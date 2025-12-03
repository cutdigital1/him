import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient, RealtimeChannel } from '@supabase/supabase-js'
import './ChatRoom.css'

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://pmgmcmflyopusnktirpn.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBtZ21jbWZseW9wdXNua3RpcnBuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ3ODg5NzIsImV4cCI6MjA4MDM2NDk3Mn0.z2IBnMS2B8UPfDp8NNO9tGQDk2txRNXYoBuFo9g2PfY'
const supabase = createClient(supabaseUrl, supabaseKey)

interface Message {
  id: string
  username: string
  message: string
  timestamp: Date
}

interface ChatRoomProps {
  isOpen: boolean
  onClose: () => void
}

const ChatRoom: React.FC<ChatRoomProps> = ({ isOpen, onClose }) => {
  const [username, setUsername] = useState('')
  const [usernameSubmitted, setUsernameSubmitted] = useState(false)
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [userCount, setUserCount] = useState(0)
  const [isTyping, setIsTyping] = useState(false)
  const [messagesChannel, setMessagesChannel] = useState<RealtimeChannel | null>(null)
  const [usersChannel, setUsersChannel] = useState<RealtimeChannel | null>(null)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Initialize Supabase subscriptions when chat opens
  useEffect(() => {
    if (isOpen && !messagesChannel) {
      // Load existing messages
      const loadMessages = async () => {
        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .order('created_at', { ascending: true })
          .limit(50)

        if (data && !error) {
          const formattedMessages: Message[] = data.map(msg => ({
            id: msg.id,
            username: msg.username,
            message: msg.message,
            timestamp: new Date(msg.created_at)
          }))
          setMessages(formattedMessages)
        }
      }

      loadMessages()

      // Subscribe to new messages
      const messagesSub = supabase
        .channel('messages')
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'messages'
        }, (payload) => {
          const newMessage: Message = {
            id: payload.new.id,
            username: payload.new.username,
            message: payload.new.message,
            timestamp: new Date(payload.new.created_at)
          }
          setMessages(prev => [...prev, newMessage])
        })
        .subscribe()

      setMessagesChannel(messagesSub)

      // Subscribe to user count changes
      const usersSub = supabase
        .channel('online_users')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'online_users'
        }, async () => {
          const { count, error } = await supabase
            .from('online_users')
            .select('*', { count: 'exact', head: true })

          if (!error) {
            setUserCount(count || 0)
          }
        })
        .subscribe()

      setUsersChannel(usersSub)

      console.log('Connected to Supabase')
    }

    return () => {
      if (messagesChannel) {
        messagesChannel.unsubscribe()
        setMessagesChannel(null)
      }
      if (usersChannel) {
        usersChannel.unsubscribe()
        setUsersChannel(null)
      }
    }
  }, [isOpen, messagesChannel, usersChannel])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Cleanup typing timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current)
      }
    }
  }, [])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleUsernameSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (username.trim()) {
      // Add user to online users
      const { error: userError } = await supabase
        .from('online_users')
        .upsert({
          username: username.trim(),
          last_seen: new Date().toISOString()
        })

      if (!userError) {
        // Add welcome message
        await supabase
          .from('messages')
          .insert({
            username: 'HIM_Bot',
            message: `Welcome to the HIM public chatroom, ${username.trim()}!`,
            type: 'system'
          })

        setUsernameSubmitted(true)
      }
    }
  }

  const handleMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (message.trim() && username) {
      const { error } = await supabase
        .from('messages')
        .insert({
          username: username,
          message: message.trim(),
          type: 'user'
        })

      if (!error) {
        setMessage('')
      }
    }
  }

  const handleTyping = () => {
    if (!usernameSubmitted) return

    if (!isTyping) {
      setIsTyping(true)
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false)
    }, 1000)
  }

  // Cleanup user when component unmounts or chat closes
  useEffect(() => {
    return () => {
      if (!isOpen && username) {
        // Remove user from online users when chat closes
        supabase
          .from('online_users')
          .delete()
          .eq('username', username)
      }
    }
  }, [isOpen, username])

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="chat-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="chat-window"
            initial={{ scale: 0.8, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 50 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="chat-header">
              <h2>HIM PUBLIC CHATROOM</h2>
              <div className="chat-info">
                <span className="user-count">{userCount} users online</span>
                <button className="close-button" onClick={onClose}>×</button>
              </div>
            </div>

            {!usernameSubmitted ? (
              <div className="username-prompt">
                <motion.div
                  className="username-form"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <h3>ENTER YOUR IDENTITY</h3>
                  <form onSubmit={handleUsernameSubmit}>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Choose your username..."
                      maxLength={20}
                      autoFocus
                    />
                    <motion.button
                      type="submit"
                      className="enter-button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      disabled={!username.trim()}
                    >
                      ENTER CHATROOM
                    </motion.button>
                  </form>
                </motion.div>
              </div>
            ) : (
              <div className="chat-content">
                <div className="messages-container">
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      className={`message ${msg.username === username ? 'own-message' : ''}`}
                      initial={{ opacity: 0, x: msg.username === username ? 20 : -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="message-header">
                        <span className="message-username">{msg.username}</span>
                        <span className="message-time">{formatTime(msg.timestamp)}</span>
                      </div>
                      <div className="message-content">{msg.message}</div>
                    </motion.div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                <form className="message-form" onSubmit={handleMessageSubmit}>
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value)
                      handleTyping()
                    }}
                    placeholder="Type your message..."
                    maxLength={500}
                  />
                  <motion.button
                    type="submit"
                    className="send-button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={!message.trim()}
                  >
                    SEND
                  </motion.button>
                </form>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default ChatRoom
