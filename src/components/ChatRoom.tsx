import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient, RealtimeChannel } from '@supabase/supabase-js'
import './ChatRoom.css'

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://gtzpiykcjjwafdfwmrij.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd0enBpeWtjamp3YWZkZndtcmlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUyMTQ1NzUsImV4cCI6MjA4MDc5MDU3NX0.3y1fUm9ZCY67YhHLVVuqKOOmZDb5EMWv7qtdjI2qTFo'
const supabase = createClient(supabaseUrl, supabaseKey)

interface Message {
  id: string
  username: string
  message: string
  timestamp: Date
  image_url?: string
}

interface ChatRoomProps {
  isOpen: boolean
  onClose: () => void
}

const ChatRoom: React.FC<ChatRoomProps> = ({ isOpen }) => {
  const [username, setUsername] = useState(() => {
    const savedUsername = localStorage.getItem('himChatUsername') || ''
    return savedUsername
  })
  const [usernameSubmitted, setUsernameSubmitted] = useState(() => {
    const savedUsername = localStorage.getItem('himChatUsername')
    return !!savedUsername
  })
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [userCount, setUserCount] = useState(0)
  const [isTyping, setIsTyping] = useState(false)
  const [messagesChannel, setMessagesChannel] = useState<RealtimeChannel | null>(null)
  const [usersChannel, setUsersChannel] = useState<RealtimeChannel | null>(null)
  const [isExpanded, setIsExpanded] = useState(false)
  const [reactionPickerOpen, setReactionPickerOpen] = useState(false)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Initialize Supabase subscriptions when chat opens
  useEffect(() => {
    if (isOpen && !messagesChannel) {
      // Load existing messages
      const loadMessages = async () => {
        const { data, error } = await supabase
          .from('messages')
          .select('id, username, message, created_at')
          .order('created_at', { ascending: true })
          .limit(50)

        if (error) {
          console.error('Error loading messages:', error)
        } else if (data) {
          const formattedMessages: Message[] = data.map((msg: any) => ({
            id: msg.id,
            username: msg.username,
            message: msg.message,
            timestamp: new Date(msg.created_at),
            image_url: undefined // Column doesn't exist in schema
          }))
          setMessages(formattedMessages)
          console.log('Loaded messages:', formattedMessages.length)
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
          console.log('Real-time message received:', payload)
          const newMessage: Message = {
            id: payload.new.id,
            username: payload.new.username,
            message: payload.new.message,
            timestamp: new Date(payload.new.created_at),
            image_url: undefined // Column doesn't exist in schema
          }
          setMessages(prev => {
            // Check if message already exists (avoid duplicates)
            const exists = prev.some(msg => msg.id === newMessage.id)
            if (exists) {
              console.log('Message already exists, skipping duplicate')
              return prev
            }
            console.log('Adding new message to state')
            return [...prev, newMessage]
          })
        })
        .subscribe((status) => {
          console.log('Messages subscription status:', status)
        })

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

      // Fetch initial user count
      const fetchUserCount = async () => {
        const { count, error } = await supabase
          .from('online_users')
          .select('*', { count: 'exact', head: true })

        if (!error) {
          setUserCount(count || 0)
          console.log('Initial user count:', count || 0)
        } else {
          console.error('Error fetching user count:', error)
        }
      }

      fetchUserCount()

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
    e.stopPropagation()
    const trimmedUsername = username.trim()
    if (trimmedUsername) {
      // Save username to localStorage
      localStorage.setItem('himChatUsername', trimmedUsername)
      setUsername(trimmedUsername)
      
      // Set username as submitted first (so user can enter chat even if online_users fails)
      setUsernameSubmitted(true)
      
      // Try to add user to online users (non-blocking)
      try {
        const { error: userError } = await supabase
          .from('online_users')
          .upsert({
            username: trimmedUsername,
            last_seen: new Date().toISOString()
          }, {
            onConflict: 'username'
          })

        if (userError) {
          console.error('Error adding user to online users:', userError)
          // Don't block user from entering chat if this fails
        } else {
          console.log('User added to online users:', trimmedUsername)
        }
      } catch (err) {
        console.error('Exception adding user to online users:', err)
        // Don't block user from entering chat if this fails
      }
    }
  }

  // Update last_seen periodically to keep user "online"
  useEffect(() => {
    if (!usernameSubmitted || !username) return

    const updateLastSeen = async () => {
      try {
        await supabase
          .from('online_users')
          .upsert({
            username: username,
            last_seen: new Date().toISOString()
          }, {
            onConflict: 'username'
          })
      } catch (err) {
        console.error('Error updating last_seen:', err)
      }
    }

    // Update immediately
    updateLastSeen()

    // Update every 30 seconds to keep user online
    const interval = setInterval(updateLastSeen, 30000)

    return () => clearInterval(interval)
  }, [usernameSubmitted, username])

  const handleReactionSelect = (reaction: string) => {
    setReactionPickerOpen(false)
    // Automatically send the reaction as a message
    const currentUsername = username || localStorage.getItem('himChatUsername') || ''
    if (currentUsername) {
      sendReactionMessage(currentUsername, reaction)
    }
  }

  const sendReactionMessage = async (currentUsername: string, reaction: string) => {
    try {
      const messageData: any = {
        username: currentUsername,
        message: reaction
      }
      
      console.log('Sending reaction:', messageData)
      
      const { data, error } = await supabase
        .from('messages')
        .insert(messageData)
        .select()

      if (error) {
        console.error('Error sending reaction:', error)
        alert(`Failed to send reaction: ${error.message}`)
      } else {
        console.log('Reaction sent successfully:', data)
        
        // Optimistically add message to local state
        if (data && data.length > 0) {
          const newMessage: Message = {
            id: data[0].id,
            username: currentUsername,
            message: reaction,
            timestamp: new Date(),
            image_url: undefined
          }
          setMessages(prev => {
            const exists = prev.some(msg => msg.id === newMessage.id)
            if (exists) return prev
            return [...prev, newMessage]
          })
        }
      }
    } catch (err: any) {
      console.error('Exception sending reaction:', err)
      alert(`Failed to send reaction: ${err?.message || err}`)
    }
  }

  const handleMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    console.log('handleMessageSubmit called', { message, username })
    
    // Get username from localStorage if not in state
    const currentUsername = username || localStorage.getItem('himChatUsername') || ''
    
    console.log('Current username:', currentUsername)
    
    if (!currentUsername) {
      console.error('No username found. Please enter a username first.')
      alert('Please enter a username first.')
      return
    }

    const messageToSend = message.trim()
    if (!messageToSend) {
      console.log('No message to send')
      return
    }

    // Clear the input immediately for better UX
    setMessage('')

    // Send message
    try {
      const messageData: any = {
        username: currentUsername,
        message: messageToSend
      }
      
      console.log('Attempting to insert message:', messageData)
      
      const { data, error } = await supabase
        .from('messages')
        .insert(messageData)
        .select()

      if (error) {
        console.error('Error sending message:', error)
        console.error('Error details:', JSON.stringify(error, null, 2))
        // Restore message if send failed
        setMessage(messageToSend)
        alert(`Failed to send message: ${error.message}. Check console for details.`)
      } else {
        console.log('Message sent successfully:', data)
        
        // Optimistically add message to local state immediately
        // (in case real-time subscription has a delay)
        if (data && data.length > 0) {
          const newMessage: Message = {
            id: data[0].id,
            username: currentUsername,
            message: messageToSend,
            timestamp: new Date(data[0].created_at || new Date()),
            image_url: undefined
          }
          setMessages(prev => {
            // Check if message already exists (avoid duplicates)
            const exists = prev.some(msg => msg.id === newMessage.id)
            if (exists) {
              return prev
            }
            return [...prev, newMessage]
          })
        }
      }
    } catch (err: any) {
      console.error('Exception sending message:', err)
      // Restore message if send failed
      setMessage(messageToSend)
      alert(`Failed to send message: ${err?.message || err}`)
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
          .then(({ error }) => {
            if (error) {
              console.error('Error removing user from online users:', error)
            } else {
              console.log('User removed from online users:', username)
            }
          })
      }
    }
  }, [isOpen, username])

  // Cleanup on page unload (try to remove user when page closes)
  useEffect(() => {
    if (!username) return

    const handleBeforeUnload = () => {
      // Try to remove user synchronously (may not always work)
      supabase
        .from('online_users')
        .delete()
        .eq('username', username)
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [username])

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded)
  }

  // Prevent background scrolling when chat is expanded
  useEffect(() => {
    if (isExpanded) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isExpanded])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {isExpanded && (
            <motion.div
              className="chat-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={toggleExpanded}
            />
          )}
          <motion.div
            className={`chat-window ${isExpanded ? 'expanded' : 'compact'}`}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{
              scale: 1,
              opacity: 1,
              width: isExpanded ? '90vw' : '320px',
              height: isExpanded ? '80vh' : '70px'
            }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            drag={false}
            onWheel={(e) => {
              if (isExpanded) {
                e.stopPropagation()
              }
            }}
          >
            <div className="chat-header">
              {isExpanded ? (
                <>
                  <h2>HIM PUBLIC CHATROOM</h2>
                  <div className="chat-info">
                    <span className="user-count">{userCount} users online</span>
                  </div>
                  <button className="close-button" onClick={toggleExpanded}>×</button>
                </>
              ) : (
                <div className="compact-header">
                  <span className="chat-title">HIM CHAT</span>
                  <span className="user-count-compact">{userCount}</span>
                  <button className="join-button" onClick={(e) => { e.stopPropagation(); toggleExpanded(); }}>JOIN</button>
                </div>
              )}
            </div>

            {isExpanded && (
              <div className="chat-body">
                {!usernameSubmitted ? (
                  <div className="username-prompt">
                    <motion.div
                      className="username-form"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      <h3>ENTER YOUR IDENTITY</h3>
                      <form 
                        onSubmit={handleUsernameSubmit}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          placeholder="Choose your username..."
                          maxLength={20}
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && username.trim()) {
                              e.preventDefault()
                              handleUsernameSubmit(e as any)
                            }
                          }}
                        />
                        <motion.button
                          type="submit"
                          className="enter-button"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          disabled={!username.trim()}
                          onClick={(e) => {
                            e.stopPropagation()
                            console.log('ENTER CHATROOM button clicked', { username: username.trim() })
                            if (!username.trim()) {
                              e.preventDefault()
                            }
                          }}
                        >
                          ENTER CHATROOM
                        </motion.button>
                      </form>
                    </motion.div>
                  </div>
                ) : (
                  <div className="chat-content">
                    <div className="messages-container">
                      {messages.map((msg, index) => {
                        const prevMessage = index > 0 ? messages[index - 1] : null
                        const showUsername = !prevMessage || prevMessage.username !== msg.username
                        
                        return (
                          <motion.div
                            key={msg.id}
                            className={`message ${msg.username === username ? 'own-message' : ''} ${!showUsername ? 'grouped-message' : ''}`}
                            initial={{ opacity: 0, x: msg.username === username ? 20 : -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3 }}
                          >
                            {showUsername && (
                              <div className="message-header">
                                <span className="message-username">{msg.username}</span>
                              </div>
                            )}
                            {msg.message && (
                              <div className="message-content">
                                {msg.message.startsWith('REACTION:') ? (
                                  <img 
                                    src={msg.message.replace('REACTION:', '')} 
                                    alt="Reaction" 
                                    className="reaction-image"
                                    onError={(e) => {
                                      // If image fails to load, show placeholder
                                      const target = e.target as HTMLImageElement
                                      target.style.display = 'none'
                                      target.parentElement!.innerHTML = '<span style="color: rgba(0, 255, 136, 0.6);">[Reaction]</span>'
                                    }}
                                  />
                                ) : (
                                  msg.message
                                )}
                              </div>
                            )}
                          </motion.div>
                        )
                      })}
                      <div ref={messagesEndRef} />
                    </div>

                    <form 
                      className="message-form" 
                      onSubmit={handleMessageSubmit} 
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey && message.trim()) {
                          e.preventDefault()
                          handleMessageSubmit(e as any)
                        }
                      }}
                    >
                      <div className="input-row">
                        <input
                          type="text"
                          value={message}
                          onChange={(e) => {
                            setMessage(e.target.value)
                            handleTyping()
                          }}
                          placeholder="Type your message..."
                          maxLength={500}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey && message.trim()) {
                              e.preventDefault()
                              handleMessageSubmit(e as any)
                            }
                          }}
                        />
                        <div className="attach-button-wrapper">
                          <button
                            type="button"
                            className="attach-button"
                            onClick={(e) => {
                              e.stopPropagation()
                              e.preventDefault()
                              setReactionPickerOpen(!reactionPickerOpen)
                            }}
                          >
                            📎
                          </button>
                          {reactionPickerOpen && (
                            <div className="reaction-picker">
                              <div className="reaction-grid">
                                {Array.from({ length: 6 }, (_, i) => (
                                  <div
                                    key={i}
                                    className="reaction-item"
                                    onClick={() => handleReactionSelect(`REACTION:/elements/react${i + 1}.png`)}
                                  >
                                    <img
                                      src={`/elements/react${i + 1}.png`}
                                      alt={`Reaction ${i + 1}`}
                                      className="reaction-image"
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        <motion.button
                          type="submit"
                          className="send-button"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          disabled={!message.trim()}
                          onClick={(e) => {
                            e.stopPropagation()
                            console.log('Send button clicked', { message, username })
                          }}
                        >
                          SEND
                        </motion.button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default ChatRoom
