import { useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent, ReactNode } from 'react'
import './App.css'

type IconName = 'arrow-left' | 'check' | 'chevron' | 'close' | 'file' | 'info' | 'message' | 'more' | 'paperclip' | 'pin' | 'plus' | 'search' | 'send' | 'smile' | 'users'
type ChatKind = 'direct' | 'group'

type Contact = {
  id: string
  name: string
  initials: string
  color: string
  online: boolean
  subtitle: string
  kind: ChatKind
  memberCount?: number
}

type Conversation = Contact & {
  unread: number
  preview: string
  timeLabel: string
  updatedAt: number
}

type ChatMessage = {
  id: string
  sender: 'me' | 'other'
  text: string
  time: string
  author?: string
  attachment?: string
  read?: boolean
}

type ChatData = {
  conversations: Conversation[]
  messagesByChat: Record<string, ChatMessage[]>
}

const STORAGE_KEY = 'relay-chat-demo-v1'

const contactDirectory: Contact[] = [
  { id: 'maya', name: 'Maya Chen', initials: 'MC', color: '#bc9cff', online: true, subtitle: 'Product designer', kind: 'direct' },
  { id: 'jordan', name: 'Jordan Lee', initials: 'JL', color: '#f4a47e', online: false, subtitle: 'Product manager', kind: 'direct' },
  { id: 'studio', name: 'Studio Crew', initials: 'SC', color: '#69d2bf', online: true, subtitle: '4 members', kind: 'group', memberCount: 4 },
  { id: 'sam', name: 'Sam Rivera', initials: 'SR', color: '#f1ca72', online: true, subtitle: 'Frontend engineer', kind: 'direct' },
  { id: 'riley', name: 'Riley Park', initials: 'RP', color: '#f38ca4', online: false, subtitle: 'Photographer', kind: 'direct' },
  { id: 'nora', name: 'Nora Kim', initials: 'NK', color: '#7caeff', online: true, subtitle: 'Illustrator', kind: 'direct' },
  { id: 'leo', name: 'Leo Grant', initials: 'LG', color: '#9bdaa2', online: false, subtitle: 'Community lead', kind: 'direct' },
]

const iconArt: Record<IconName, ReactNode> = {
  'arrow-left': <path d="m15 18-6-6 6-6M9 12h12" />,
  check: <path d="m5 12 4 4L19 6" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  close: <path d="m18 6-12 12M6 6l12 12" />,
  file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h6" /></>,
  info: <><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></>,
  message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" /></>,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  paperclip: <path d="m21.4 11.1-8.5 8.5a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5" />,
  pin: <><path d="m16 3 5 5-4 1-4 4-1 7-2-2-2-2-2-2 7-1 4-4z" /><path d="m2 22 7-7" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
  smile: <><circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
}

function Icon({ name, size = 19 }: { name: IconName; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {iconArt[name]}
    </svg>
  )
}

function Avatar({ contact, size = 'normal' }: { contact: Pick<Contact, 'name' | 'initials' | 'color' | 'online' | 'kind'>; size?: 'normal' | 'large' | 'small' }) {
  return (
    <span className={`avatar avatar-${size}`} style={{ backgroundColor: `${contact.color}20`, color: contact.color }} aria-label={`${contact.name}${contact.online ? ', online' : ''}`}>
      {contact.kind === 'group' ? <Icon name="users" size={size === 'large' ? 25 : 19} /> : contact.initials}
      {contact.online && contact.kind !== 'group' && <span className="online-indicator" aria-hidden="true" />}
    </span>
  )
}

function seedData(): ChatData {
  const now = Date.now()
  const conversations: Conversation[] = [
    { ...contactDirectory[0], unread: 2, preview: 'Sent over the latest mockups ✨', timeLabel: '2m', updatedAt: now - 2 * 60_000 },
    { ...contactDirectory[2], unread: 3, preview: 'Maya: Final review at 3?', timeLabel: '18m', updatedAt: now - 18 * 60_000 },
    { ...contactDirectory[1], unread: 0, preview: 'Perfect, I’ll take a look.', timeLabel: '1h', updatedAt: now - 60 * 60_000 },
    { ...contactDirectory[3], unread: 0, preview: 'The notification flow is ready!', timeLabel: '3h', updatedAt: now - 3 * 60 * 60_000 },
    { ...contactDirectory[4], unread: 0, preview: 'See you then 👋', timeLabel: 'Yesterday', updatedAt: now - 22 * 60 * 60_000 },
  ]

  return {
    conversations,
    messagesByChat: {
      maya: [
        { id: 'maya-1', sender: 'other', text: 'Hey Alex! How is the new dashboard coming along?', time: '9:14 AM' },
        { id: 'maya-2', sender: 'me', text: 'Really well. I’ve been tightening up the navigation and the empty states.', time: '9:16 AM', read: true },
        { id: 'maya-3', sender: 'other', text: 'Nice. I put together a fresh pass on the inbox cards. The spacing feels much calmer now.', time: '9:18 AM' },
        { id: 'maya-4', sender: 'other', text: 'Sent over the latest mockups ✨', time: '9:19 AM', attachment: 'Inbox explorations.fig' },
        { id: 'maya-5', sender: 'me', text: 'These are great. The lighter hierarchy makes the important stuff pop without shouting.', time: '9:22 AM', read: true },
        { id: 'maya-6', sender: 'other', text: 'Exactly what I was hoping for! Want to review the details together this afternoon?', time: '9:24 AM' },
      ],
      studio: [
        { id: 'studio-1', sender: 'other', author: 'Sam', text: 'Morning team — the new build is ready for a quick look.', time: '8:51 AM' },
        { id: 'studio-2', sender: 'me', text: 'Taking a look now. The new composer feels much better.', time: '8:54 AM', read: true },
        { id: 'studio-3', sender: 'other', author: 'Maya', text: 'Final review at 3?', time: '9:03 AM' },
      ],
      jordan: [
        { id: 'jordan-1', sender: 'other', text: 'Could we move the launch sync to 2:30?', time: '8:06 AM' },
        { id: 'jordan-2', sender: 'me', text: 'That works for me. I’ll update the invite.', time: '8:11 AM', read: true },
        { id: 'jordan-3', sender: 'other', text: 'Perfect, I’ll take a look.', time: '8:15 AM' },
      ],
      sam: [
        { id: 'sam-1', sender: 'me', text: 'Do you have the latest notification flow?', time: '7:42 AM', read: true },
        { id: 'sam-2', sender: 'other', text: 'The notification flow is ready! Just pushed the final branch.', time: '7:49 AM' },
      ],
      riley: [
        { id: 'riley-1', sender: 'other', text: 'I’ll be near the studio tomorrow if you want to grab coffee.', time: 'Yesterday' },
        { id: 'riley-2', sender: 'me', text: 'That sounds lovely. Let’s meet around 10?', time: 'Yesterday', read: true },
        { id: 'riley-3', sender: 'other', text: 'See you then 👋', time: 'Yesterday' },
      ],
    },
  }
}

function isChatData(value: unknown): value is ChatData {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Partial<ChatData>
  return Array.isArray(candidate.conversations) && typeof candidate.messagesByChat === 'object' && candidate.messagesByChat !== null
}

function loadData(): ChatData {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed: unknown = JSON.parse(saved)
      if (isChatData(parsed)) return parsed
    }
  } catch {
    // Private browsing or blocked storage falls back to the sample conversations.
  }
  return seedData()
}

function currentTime() {
  return new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit' }).format(new Date())
}

function App() {
  const [data, setData] = useState<ChatData>(loadData)
  const [activeId, setActiveId] = useState('maya')
  const [activeFilter, setActiveFilter] = useState<'all' | 'unread' | 'groups'>('all')
  const [conversationSearch, setConversationSearch] = useState('')
  const [messageSearch, setMessageSearch] = useState('')
  const [messageSearchOpen, setMessageSearchOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [attachment, setAttachment] = useState<string | null>(null)
  const [newChatOpen, setNewChatOpen] = useState(false)
  const [newChatSearch, setNewChatSearch] = useState('')
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [mobileListOpen, setMobileListOpen] = useState(true)
  const [toast, setToast] = useState('')
  const [muted, setMuted] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const messageSearchRef = useRef<HTMLInputElement>(null)
  const newChatSearchRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // The app still works for the current session if storage is unavailable.
    }
  }, [data])

  useEffect(() => {
    if (messageSearchOpen) messageSearchRef.current?.focus()
  }, [messageSearchOpen])

  useEffect(() => {
    if (newChatOpen) newChatSearchRef.current?.focus()
  }, [newChatOpen])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    const handleShortcut = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNewChatOpen(false)
        setDetailsOpen(false)
        setMessageSearchOpen(false)
      }
      if (event.key === '/' && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement)) {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  const activeChat = data.conversations.find((conversation) => conversation.id === activeId) ?? data.conversations[0]
  if (!activeChat) return null
  const activeMessages = data.messagesByChat[activeChat.id] ?? []
  const query = conversationSearch.trim().toLowerCase()
  const visibleConversations = data.conversations
    .filter((conversation) => activeFilter === 'all' || (activeFilter === 'unread' ? conversation.unread > 0 : conversation.kind === 'group'))
    .filter((conversation) => !query || `${conversation.name} ${conversation.preview}`.toLowerCase().includes(query))
    .sort((first, second) => second.updatedAt - first.updatedAt)
  const searchedMessages = activeMessages.filter((message) => !messageSearch.trim() || `${message.text} ${message.attachment ?? ''}`.toLowerCase().includes(messageSearch.trim().toLowerCase()))
  const todayLabel = new Intl.DateTimeFormat([], { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()).toUpperCase()
  const newChatContacts = contactDirectory.filter((contact) => `${contact.name} ${contact.subtitle}`.toLowerCase().includes(newChatSearch.trim().toLowerCase()))

  const selectChat = (conversation: Conversation) => {
    setActiveId(conversation.id)
    setMobileListOpen(false)
    setData((previous) => ({
      ...previous,
      conversations: previous.conversations.map((item) => item.id === conversation.id ? { ...item, unread: 0 } : item),
    }))
  }

  const startConversation = (contact: Contact) => {
    const existing = data.conversations.find((conversation) => conversation.id === contact.id)
    if (!existing) {
      const newConversation: Conversation = {
        ...contact,
        unread: 0,
        preview: 'Say hello to start the conversation',
        timeLabel: 'now',
        updatedAt: (data.conversations[0]?.updatedAt ?? 0) + 1,
      }
      setData((previous) => ({
        conversations: [newConversation, ...previous.conversations],
        messagesByChat: { ...previous.messagesByChat, [contact.id]: [] },
      }))
    }
    setActiveId(contact.id)
    setMobileListOpen(false)
    setNewChatOpen(false)
    setNewChatSearch('')
  }

  const sendMessage = () => {
    const text = draft.trim()
    if (!text && !attachment) return
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      sender: 'me',
      text,
      time: currentTime(),
      attachment: attachment ?? undefined,
      read: false,
    }
    const preview = text || `Shared ${attachment}`
    setData((previous) => ({
      conversations: previous.conversations
        .map((conversation) => conversation.id === activeChat.id
          ? { ...conversation, preview, timeLabel: 'now', updatedAt: Date.now(), unread: 0 }
          : conversation)
        .sort((first, second) => second.updatedAt - first.updatedAt),
      messagesByChat: {
        ...previous.messagesByChat,
        [activeChat.id]: [...(previous.messagesByChat[activeChat.id] ?? []), message],
      },
    }))
    setDraft('')
    setAttachment(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    sendMessage()
  }

  const handleComposerKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className={`app-shell ${mobileListOpen ? 'mobile-list-open' : 'mobile-chat-open'} ${detailsOpen ? 'details-open' : ''}`}>
      <aside className="sidebar" aria-label="Conversations">
        <div className="brand-row">
          <div className="brand-mark"><Icon name="message" size={21} /></div>
          <div className="brand-word">relay<span>.</span></div>
          <span className="demo-pill">DEMO</span>
        </div>

        <div className="sidebar-heading">
          <div>
            <p className="eyebrow">YOUR SPACE</p>
            <h1>Messages</h1>
          </div>
          <button className="icon-button new-chat-button" type="button" aria-label="Start a new conversation" title="New conversation" onClick={() => setNewChatOpen(true)}>
            <Icon name="plus" />
          </button>
        </div>

        <label className="search-box">
          <Icon name="search" size={18} />
          <input ref={searchRef} value={conversationSearch} onChange={(event) => setConversationSearch(event.target.value)} placeholder="Search conversations" aria-label="Search conversations" />
          <kbd>/</kbd>
        </label>

        <div className="filter-tabs" role="tablist" aria-label="Conversation filters">
          <button className={activeFilter === 'all' ? 'selected' : ''} type="button" role="tab" aria-selected={activeFilter === 'all'} onClick={() => setActiveFilter('all')}>All <span>{data.conversations.length}</span></button>
          <button className={activeFilter === 'unread' ? 'selected' : ''} type="button" role="tab" aria-selected={activeFilter === 'unread'} onClick={() => setActiveFilter('unread')}>Unread</button>
          <button className={activeFilter === 'groups' ? 'selected' : ''} type="button" role="tab" aria-selected={activeFilter === 'groups'} onClick={() => setActiveFilter('groups')}>Groups</button>
        </div>

        <div className="conversation-list">
          {visibleConversations.length > 0 ? visibleConversations.map((conversation) => (
            <button className={`conversation-item ${conversation.id === activeChat.id ? 'active' : ''}`} type="button" key={conversation.id} onClick={() => selectChat(conversation)} aria-current={conversation.id === activeChat.id ? 'true' : undefined}>
              <Avatar contact={conversation} />
              <span className="conversation-copy">
                <span className="conversation-name-row"><strong>{conversation.name}</strong><small>{conversation.timeLabel}</small></span>
                <span className="conversation-preview-row"><span>{conversation.preview}</span>{conversation.unread > 0 && <b className="unread-count">{conversation.unread}</b>}</span>
              </span>
            </button>
          )) : <div className="empty-list"><span className="empty-icon"><Icon name="search" size={21} /></span><strong>No conversations found</strong><span>Try another name or filter.</span></div>}
        </div>

        <div className="sidebar-footer">
          <span className="profile-avatar">AD<span /></span>
          <span className="profile-copy"><strong>Alex Dawson</strong><small><i /> Available</small></span>
          <button className="icon-button profile-more" type="button" aria-label="Profile options" title="Profile options" onClick={() => setToast('You’re all set, Alex.') }><Icon name="more" /></button>
        </div>
      </aside>

      <main className="workspace">
        <section className="chat-panel" aria-label={`Conversation with ${activeChat.name}`}>
          <header className="chat-header">
            <button className="icon-button mobile-back" type="button" aria-label="Back to conversations" onClick={() => setMobileListOpen(true)}><Icon name="arrow-left" /></button>
            <Avatar contact={activeChat} size="large" />
            <div className="chat-heading-copy">
              <div className="chat-name-line"><h2>{activeChat.name}</h2>{activeChat.kind === 'group' && <span className="member-chip"><Icon name="users" size={13} /> {activeChat.memberCount ?? 2}</span>}</div>
              <p><span className={`status-dot ${activeChat.online ? 'online' : ''}`} />{activeChat.online ? (activeChat.kind === 'group' ? '3 members online' : 'Online now') : 'Last active recently'}</p>
            </div>
            <div className="chat-actions">
              <button className={`icon-button ${messageSearchOpen ? 'action-active' : ''}`} type="button" aria-label="Search in conversation" title="Search messages" onClick={() => { setMessageSearchOpen((open) => !open); setMessageSearch('') }}><Icon name="search" /></button>
              <button className={`icon-button ${detailsOpen ? 'action-active' : ''}`} type="button" aria-label="Conversation details" title="Conversation details" onClick={() => setDetailsOpen((open) => !open)}><Icon name="info" /></button>
            </div>
          </header>

          {messageSearchOpen && <div className="message-search-row"><Icon name="search" size={17} /><input ref={messageSearchRef} value={messageSearch} onChange={(event) => setMessageSearch(event.target.value)} placeholder={`Search messages with ${activeChat.name}`} aria-label="Search messages in this conversation" /><button type="button" aria-label="Close message search" onClick={() => { setMessageSearchOpen(false); setMessageSearch('') }}><Icon name="close" size={17} /></button></div>}

          <div className="messages-scroll" aria-live="polite">
            <div className="conversation-intro">
              <span className="intro-line" />
              <span>{activeChat.kind === 'group' ? 'GROUP CONVERSATION' : 'YOUR CONVERSATION'}</span>
              <span className="intro-line" />
            </div>
            <div className="date-divider"><span>{todayLabel}</span></div>
            {searchedMessages.length > 0 ? <div className="message-stack">
              {searchedMessages.map((message) => (
                <div className={`message-row ${message.sender === 'me' ? 'message-row-me' : ''}`} key={message.id}>
                  {message.sender === 'other' && <Avatar contact={activeChat} size="small" />}
                  <div className="message-content">
                    {activeChat.kind === 'group' && message.sender === 'other' && message.author && <span className="message-author">{message.author}</span>}
                    <div className={`message-bubble ${message.sender === 'me' ? 'bubble-me' : 'bubble-other'}`}>
                      {message.attachment && <div className="file-card"><span className="file-icon"><Icon name="file" size={18} /></span><span><strong>{message.attachment}</strong><small>Shared attachment</small></span><Icon name="chevron" size={15} /></div>}
                      {message.text && <p>{message.text}</p>}
                    </div>
                    <span className="message-meta">{message.time}{message.sender === 'me' && <span className="read-check" aria-label={message.read ? 'Read' : 'Sent'}><Icon name="check" size={14} />{message.read && <Icon name="check" size={14} />}</span>}</span>
                  </div>
                </div>
              ))}
            </div> : <div className="empty-search"><span className="empty-icon"><Icon name="search" size={22} /></span><strong>No messages match “{messageSearch}”</strong><span>Try a different word or clear the search.</span></div>}
            <div className="typing-row"><span className="typing-avatars"><i>{activeChat.initials[0]}</i><i>{activeChat.kind === 'group' ? 'S' : activeChat.initials[1]}</i></span><span className="typing-bubble"><i /><i /><i /></span><span>{activeChat.kind === 'group' ? 'Maya is typing' : `${activeChat.name.split(' ')[0]} is typing`}</span></div>
          </div>

          <form className="composer" onSubmit={handleSubmit}>
            {attachment && <div className="attachment-chip"><Icon name="file" size={15} /><span>{attachment}</span><button type="button" aria-label="Remove attachment" onClick={() => { setAttachment(null); if (fileInputRef.current) fileInputRef.current.value = '' }}><Icon name="close" size={14} /></button></div>}
            <div className="composer-main">
              <input ref={fileInputRef} className="visually-hidden" type="file" onChange={(event) => setAttachment(event.target.files?.[0]?.name ?? null)} aria-label="Choose an attachment" />
              <button className="composer-tool" type="button" aria-label="Attach a file" title="Attach a file" onClick={() => fileInputRef.current?.click()}><Icon name="paperclip" size={19} /></button>
              <textarea value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={handleComposerKeyDown} rows={1} placeholder={`Message ${activeChat.name}…`} aria-label={`Message ${activeChat.name}`} />
              <button className="composer-tool emoji-button" type="button" aria-label="Add a smile emoji" title="Add emoji" onClick={() => setDraft((current) => `${current}${current && !current.endsWith(' ') ? ' ' : ''}🙂`)}><Icon name="smile" size={19} /></button>
              <button className="send-button" type="submit" aria-label="Send message" disabled={!draft.trim() && !attachment}><Icon name="send" size={18} /></button>
            </div>
            <div className="composer-foot"><span><kbd>Enter</kbd> to send <i>·</i> <kbd>Shift + Enter</kbd> for a new line</span><span className="local-note">Saved in this browser</span></div>
          </form>
        </section>

        {detailsOpen && <>
          <button className="details-backdrop" type="button" aria-label="Close conversation details" onClick={() => setDetailsOpen(false)} />
          <aside className="details-panel" aria-label="Conversation details">
            <div className="details-heading"><span className="eyebrow">DETAILS</span><button className="icon-button" type="button" aria-label="Close details" onClick={() => setDetailsOpen(false)}><Icon name="close" size={18} /></button></div>
            <div className="detail-profile"><Avatar contact={activeChat} size="large" /><h3>{activeChat.name}</h3><p>{activeChat.subtitle}</p><span className="detail-presence"><i className={activeChat.online ? 'online' : ''} />{activeChat.online ? 'Online now' : 'Usually replies within a few hours'}</span></div>
            <div className="detail-actions"><button type="button" onClick={() => setMuted((value) => !value)}><span><Icon name="more" size={17} /></span>{muted ? 'Unmute' : 'Mute'}<small>{muted ? 'Notifications paused' : 'Notifications on'}</small></button><button type="button" onClick={() => setToast('Conversation link copied')}><span><Icon name="info" size={17} /></span>Share chat<small>Copy a conversation link</small></button></div>
            <section className="detail-section"><div className="detail-section-title"><h4>Shared files</h4><span>2</span></div><div className="shared-file"><span className="shared-file-icon purple"><Icon name="file" size={17} /></span><span><strong>Inbox explorations.fig</strong><small>Today · 9:19 AM</small></span></div><div className="shared-file"><span className="shared-file-icon mint"><Icon name="file" size={17} /></span><span><strong>Project notes.pdf</strong><small>Yesterday · 4:32 PM</small></span></div></section>
            <section className="detail-section"><div className="detail-section-title"><h4>Pinned message</h4><span className="pin-icon"><Icon name="pin" size={14} /></span></div><p className="pinned-copy">“The lighter hierarchy makes the important stuff pop without shouting.”</p><small className="pinned-by">Pinned by you · today</small></section>
            <div className="details-footer"><Icon name="info" size={15} /> This is an interactive demo. Messages are stored in this browser.</div>
          </aside>
        </>}
      </main>

      {newChatOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setNewChatOpen(false) }}>
        <section className="new-chat-modal" role="dialog" aria-modal="true" aria-labelledby="new-chat-title">
          <div className="modal-heading"><div><span className="eyebrow">MAKE A CONNECTION</span><h2 id="new-chat-title">New conversation</h2></div><button className="icon-button" type="button" aria-label="Close new conversation" onClick={() => setNewChatOpen(false)}><Icon name="close" /></button></div>
          <label className="search-box modal-search"><Icon name="search" size={18} /><input ref={newChatSearchRef} value={newChatSearch} onChange={(event) => setNewChatSearch(event.target.value)} placeholder="Search people" aria-label="Search people" /></label>
          <div className="contact-picker-list">
            {newChatContacts.length > 0 ? newChatContacts.map((contact) => {
              const exists = data.conversations.some((conversation) => conversation.id === contact.id)
              return <button type="button" className="contact-picker-row" key={contact.id} onClick={() => startConversation(contact)}><Avatar contact={contact} /><span><strong>{contact.name}</strong><small>{contact.subtitle}</small></span><span className="picker-action">{exists ? 'Open chat' : 'Start chat'} <Icon name="chevron" size={14} /></span></button>
            }) : <div className="empty-list modal-empty"><strong>No people found</strong><span>Try another name.</span></div>}
          </div>
          <p className="modal-footnote">New chats are saved locally in this demo.</p>
        </section>
      </div>}

      {toast && <div className="toast" role="status"><span className="toast-check"><Icon name="check" size={15} /></span>{toast}</div>}
    </div>
  )
}

export default App
