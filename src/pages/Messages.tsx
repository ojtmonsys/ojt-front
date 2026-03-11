import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Card } from '../components/Card';

import { Search, Send, User, MessageSquare, Users, Image as ImageIcon, X, Download, ArrowLeft, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { API_BASE_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useSearchParams } from 'react-router-dom';

// Socket.IO removed for Vercel compatibility - messages will refresh on page load/navigation

interface Message {
    _id: string;
    sender: {
        _id: string;
        firstName: string;
        lastName: string;
        middleName?: string;
        role: string;
        avatar?: string;
    };
    receiver: {
        _id: string;
        firstName?: string; // For User
        lastName?: string;  // For User
        middleName?: string; // For User
        name?: string;      // For Conversation
        role?: string;      // For User
        type?: string;      // For Conversation
    };
    receiverModel: 'User' | 'Conversation';
    content?: string;
    image?: string;
    createdAt: string;
    isRead: boolean;
    readBy?: {
        user: string | {
            _id: string;
            firstName: string;
            lastName: string;
            avatar?: string;
        };
        readAt: string
    }[];
    isSending?: boolean;
}



interface Conversation {
    id: string; // User ID or Conversation ID
    type: 'direct' | 'group';
    name: string;
    role?: string; // Only for direct
    lastMessage?: {
        text: string;
        timestamp: string;
        isOwn: boolean;
    };
    unreadCount: number;
    avatar?: string;
}

// Animation Variants
const sidebarContainer = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.05
        }
    }
};

const sidebarItem = {
    hidden: { opacity: 0, x: -10 },
    show: { opacity: 1, x: 0 }
};

export const Messages: React.FC = () => {
    const { user, token } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const selectedConversationId = searchParams.get('conversationId');

    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);
    const [filteredConversations, setFilteredConversations] = useState<Conversation[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [messageInput, setMessageInput] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
    const [editContent, setEditContent] = useState('');
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const [suggestedContacts, setSuggestedContacts] = useState<any[]>([]);
    const [availableTasks, setAvailableTasks] = useState<any[]>([]);
    const [availableDocuments, setAvailableDocuments] = useState<any[]>([]);

    const setSelectedConversationId = (id: string | null) => {
        if (id) {
            setSearchParams({ conversationId: id });
        } else {
            setSearchParams({});
        }
    };

    // Socket.IO removed for Vercel compatibility - messages refresh via polling/page load

    // Fetch Messages
    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/message`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (response.ok) {
                    const data = await response.json();
                    setMessages(data);
                }
            } catch (error) {
                console.error("Failed to fetch messages", error);
            } finally {
                setIsLoading(false);
            }
        };

        if (user && token) {
            fetchMessages();
        }
    }, [user, token]);

    // Fetch Suggested Contacts (unchanged...)
    useEffect(() => {
        const fetchContacts = async () => {
            if (!user || !user.program || !token) return;

            let query = {};
            if (user.role === 'student') {
                query = { role: 'coordinator', program: user.program };
            } else if (user.role === 'coordinator') {
                query = { role: 'student', program: user.program };
            } else {
                return;
            }

            try {
                const response = await fetch(`${API_BASE_URL}/user/search`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(query)
                });
                if (response.ok) {
                    const data = await response.json();
                    setSuggestedContacts(data.filter((u: any) => u._id !== user._id));
                }
            } catch (error) {
                console.error("Failed to fetch contacts", error);
            }
        };
        fetchContacts();
    }, [user, token]);

    // Fetch available tasks/docs (unchanged...)
    useEffect(() => {
        const fetchData = async () => {
            if (!token) return;
            try {
                const [tasksRes, docsRes] = await Promise.all([
                    fetch(`${API_BASE_URL}/task`, { headers: { 'Authorization': `Bearer ${token}` } }),
                    fetch(`${API_BASE_URL}/document`, { headers: { 'Authorization': `Bearer ${token}` } })
                ]);

                if (tasksRes.ok) {
                    const tasks = await tasksRes.json();
                    setAvailableTasks(tasks);
                }
                if (docsRes.ok) {
                    const docs = await docsRes.json();
                    setAvailableDocuments(docs);
                }
            } catch (error) {
                console.error("Failed to fetch tasks/docs for linking", error);
            }
        };
        fetchData();
    }, [token]);

    // Process messages into conversations (unchanged except readBy handling might implicitly help unread count if we used it, but keeping logic same)
    useEffect(() => {
        if (!user || !messages) return;

        const conversationMap = new Map<string, Conversation>();

        messages.forEach(msg => {
            const isOwn = msg.sender._id === user._id;

            let conversationId: string;
            let conversationName: string;
            let conversationType: 'direct' | 'group' = 'direct';
            let conversationRole: string | undefined;
            let conversationAvatar: string | undefined;

            if (msg.receiverModel === 'Conversation') {
                conversationId = msg.receiver._id;
                conversationName = msg.receiver.name || 'Group Chat';
                conversationType = 'group';
            } else {
                // Direct message
                if (isOwn) {
                    conversationId = msg.receiver._id;
                    conversationName = `${msg.receiver.firstName} ${msg.receiver.middleName ? msg.receiver.middleName + ' ' : ''}${msg.receiver.lastName}`;
                    conversationRole = msg.receiver.role;
                } else {
                    conversationId = msg.sender._id;
                    conversationName = `${msg.sender.firstName} ${msg.sender.middleName ? msg.sender.middleName + ' ' : ''}${msg.sender.lastName}`;
                    conversationRole = msg.sender.role;
                    conversationAvatar = msg.sender.avatar;
                }
            }

            const existingConv = conversationMap.get(conversationId);
            const messageDate = new Date(msg.createdAt).toISOString();
            const isNewer = !existingConv || new Date(messageDate) > new Date(existingConv.lastMessage?.timestamp || 0);

            if (!existingConv) {
                conversationMap.set(conversationId, {
                    id: conversationId,
                    type: conversationType,
                    name: conversationName,
                    role: conversationRole,
                    lastMessage: {
                        text: msg.content || (msg.image ? 'Sent an image' : ''),
                        timestamp: messageDate,
                        isOwn
                    },
                    unreadCount: (!isOwn && !msg.isRead) ? 1 : 0,
                    avatar: conversationAvatar
                });
            } else {
                if (conversationAvatar && !existingConv.avatar) {
                    existingConv.avatar = conversationAvatar;
                }
                if (isNewer) {
                    existingConv.lastMessage = {
                        text: msg.content || (msg.image ? 'Sent an image' : ''),
                        timestamp: messageDate,
                        isOwn
                    };
                }
                if (!isOwn && !msg.isRead) {
                    existingConv.unreadCount += 1;
                }
            }
        });

        setConversations(Array.from(conversationMap.values()).sort((a, b) =>
            new Date(b.lastMessage?.timestamp || 0).getTime() - new Date(a.lastMessage?.timestamp || 0).getTime()
        ));

    }, [messages, user]);

    // Filter conversations (unchanged)
    useEffect(() => {
        if (!searchTerm.trim()) {
            setFilteredConversations(conversations);
        } else {
            const lowerTerm = searchTerm.toLowerCase();
            setFilteredConversations(conversations.filter(c =>
                c.name.toLowerCase().includes(lowerTerm) ||
                (c.role && c.role.toLowerCase().includes(lowerTerm))
            ));
        }
    }, [searchTerm, conversations]);

    // Scroll to bottom
    useEffect(() => {
        // Only scroll on desktop/larger screens to prevent jarring jumps on mobile
        if (window.innerWidth >= 768) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [selectedConversationId, messages]);

    // Mark conversation as read when selected
    useEffect(() => {
        if (!selectedConversationId || !user) return;

        // Check if there are any unread messages in this conversation
        // OR if there are messages not yet marked as readBy me (more robust)
        const hasUnread = messages.some(msg => {
            if (msg.sender._id === user._id) return false; // Own messages are read

            const isRelevant = msg.receiverModel === 'Conversation'
                ? msg.receiver._id === selectedConversationId
                : msg.sender._id === selectedConversationId;

            if (!isRelevant) return false;

            // Check new readBy field if available
            if (msg.readBy) {
                return !msg.readBy.some(r => r.user === user._id);
            }

            return !msg.isRead;
        });

        if (hasUnread) {
            // 1. Optimistic Update
            setMessages(prev => prev.map(msg => {
                const isRelevant = msg.receiverModel === 'Conversation'
                    ? msg.receiver._id === selectedConversationId
                    : msg.sender._id === selectedConversationId;

                if (isRelevant && msg.sender._id !== user._id) {
                    const existingReadBy = msg.readBy || [];
                    if (existingReadBy.some(r => r.user === user._id)) return msg;
                    return {
                        ...msg,
                        isRead: true,
                        readBy: [...existingReadBy, { user: user._id, readAt: new Date().toISOString() }]
                    };
                }
                return msg;
            }));

            // 2. Call API
            const conversation = conversations.find(c => c.id === selectedConversationId);
            const type = conversation?.type || 'direct';

            fetch(`${API_BASE_URL}/message/conversation/${selectedConversationId}/read`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ type })
            }).catch(err => console.error("Failed to mark conversation as read", err));
        }

    }, [selectedConversationId, messages, user, token, conversations]);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = () => {
        setImageFile(null);
        setImagePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if ((!messageInput.trim() && !imageFile) || !selectedConversationId || !user) return;

        const selectedConv = conversations.find(c => c.id === selectedConversationId);

        let receiverModel: 'User' | 'Conversation' = 'User';
        if (selectedConv?.type === 'group') {
            receiverModel = 'Conversation';
        }

        // Optimistic Update
        const tempId = Date.now().toString();
        const optimisticMessage: Message = {
            _id: tempId,
            sender: {
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                avatar: user.avatar
            },
            receiver: {
                _id: selectedConversationId,
                name: selectedConv?.name
            },
            receiverModel: receiverModel,
            content: messageInput,
            image: imagePreview || undefined,
            createdAt: new Date().toISOString(),
            isRead: false,
            readBy: [],
            isSending: true
        };

        // Emit to socket for immediate feel? 
        // No, let standard persistence handle it to avoid duplicate if emit + fetch clash, 
        // but typically we emit 'new message' from client to server?
        // App seems to use REST for POST, then Server emits socket event.

        setMessages(prev => [...prev, optimisticMessage]);
        setMessageInput('');
        // Don't clear image yet, wait for send

        try {
            let imageUrl = '';
            if (imageFile) {
                const formData = new FormData();
                formData.append('image', imageFile);

                const uploadResponse = await fetch(`${API_BASE_URL}/message/upload`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    body: formData
                });

                if (uploadResponse.ok) {
                    const uploadData = await uploadResponse.json();
                    imageUrl = uploadData.imageUrl;
                }
            }

            const response = await fetch(`${API_BASE_URL}/message`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    receiver: selectedConversationId,
                    receiverModel: receiverModel,
                    content: optimisticMessage.content,
                    image: imageUrl || undefined
                })
            });

            if (response.ok) {
                const sentMessage = await response.json();
                setMessages(prev => prev.map(msg => msg._id === tempId ? sentMessage : msg));
                handleRemoveImage(); // Clear image input after successful send
            } else {
                // Remove optimistic message if failed
                setMessages(prev => prev.filter(msg => msg._id !== tempId));
                handleRemoveImage();
                alert("Failed to send message");
            }
        } catch (error) {
            console.error("Failed to send message", error);
            // Remove optimistic message if failed
            setMessages(prev => prev.filter(msg => msg._id !== tempId));
            handleRemoveImage();
            alert("Failed to send message");
        }
    };

    // ... handleUpdateMessage, handleDeleteMessage (unchanged) ...
    const handleUpdateMessage = async (messageId: string) => {
        if (!editContent.trim()) return;
        try {
            const response = await fetch(`${API_BASE_URL}/message/${messageId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ content: editContent })
            });

            if (response.ok) {
                setMessages(prev => prev.map(msg =>
                    msg._id === messageId ? { ...msg, content: editContent } : msg
                ));
                setEditingMessageId(null);
                setEditContent('');
            }
        } catch (error) {
            console.error("Failed to update message", error);
        }
    };

    const handleDeleteMessage = async (messageId: string) => {
        if (!confirm("Are you sure you want to delete this message?")) return;

        const messageToDelete = messages.find(m => m._id === messageId);
        setMessages(prev => prev.filter(msg => msg._id !== messageId));

        if (messageId.length !== 24) {
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/message/${messageId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                if (messageToDelete) {
                    setMessages(prev => [...prev, messageToDelete].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()));
                    alert("Failed to delete message");
                }
            }
        } catch (error) {
            console.error("Failed to delete message", error);
            if (messageToDelete) {
                setMessages(prev => [...prev, messageToDelete].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()));
                alert("Failed to delete message");
            }
        }
    };


    const getConversationMessages = () => {
        if (!selectedConversationId || !user) return [];
        const selectedConv = conversations.find(c => c.id === selectedConversationId);

        if (selectedConv?.type === 'group') {
            return messages.filter(msg =>
                msg.receiverModel === 'Conversation' && msg.receiver._id === selectedConversationId
            ).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        }

        return messages.filter(msg =>
            (msg.sender._id === user._id && msg.receiver._id === selectedConversationId && msg.receiverModel !== 'Conversation') ||
            (msg.sender._id === selectedConversationId && msg.receiver._id === user._id && msg.receiverModel !== 'Conversation')
        ).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    };

    // Construct display object for header (unchanged)
    let headerDisplay = { name: 'Unknown', role: 'Unknown' };
    const selectedConversation = conversations.find(c => c.id === selectedConversationId);

    if (selectedConversation) {
        headerDisplay = { name: selectedConversation.name, role: selectedConversation.role || (selectedConversation.type === 'group' ? 'Group Chat' : 'User') };
    } else {
        const selectedContact = suggestedContacts.find(c => c._id === selectedConversationId);
        if (selectedContact) {
            headerDisplay = { name: `${selectedContact.firstName} ${selectedContact.lastName}`, role: selectedContact.role };
        }
    }

    const currentMessages = getConversationMessages();



    // Map<UserId, MessageId>
    const lastReadByMap = new Map<string, string>();

    // Map<UserId, UserDetails>
    const readUserDetailsMap = new Map<string, { firstName: string; lastName: string; avatar?: string }>();

    // Iterate from oldest to newest to find the last message each user read
    currentMessages.forEach(msg => {
        if (!msg.readBy) return;
        msg.readBy.forEach(readEntry => {
            const readUser = readEntry.user;
            const userId = typeof readUser === 'string' ? readUser : readUser._id;

            if (userId === user?._id) return; // Don't show own avatar

            // Overwrite with latest message ID (since we iterate old -> new)
            lastReadByMap.set(userId, msg._id);

            if (typeof readUser !== 'string') {
                readUserDetailsMap.set(userId, {
                    firstName: readUser.firstName,
                    lastName: readUser.lastName,
                    avatar: readUser.avatar
                });
            }
        });
    });

    // Helper to get users who read THIS specific message as their LAST message
    const getSeenAvatarsForMessage = (messageId: string) => {
        const usersOnThisMessage: string[] = [];
        lastReadByMap.forEach((lastMsgId, userId) => {
            if (lastMsgId === messageId) {
                usersOnThisMessage.push(userId);
            }
        });
        return usersOnThisMessage.map(userId => readUserDetailsMap.get(userId)).filter(Boolean);
    };



    // Also, if it's a DM and `isRead` is true, we might fallback to showing avatar on the last message if readBy is empty (legacy support)
    // But `readBy` is new. For old messages `isRead` might be true but `readBy` empty.
    // Logic: If DM and `isRead` is true, assume receiver read the *last* message sent by me?
    // Let's stick to `readBy` for the new feature.

    const renderMessageContent = (content: string, isOwn: boolean) => {
        if (!content) return null;

        const taskMap = new Map(availableTasks.map((t: any) => [t.title.toLowerCase(), t._id]));
        const docMap = new Map(availableDocuments.map((d: any) => [d.documentName.toLowerCase(), d._id]));

        const universalLinks: Record<string, string> = {
            "documents": user?.role === 'student' ? "/upload-documents" : "/documents",
            "document": user?.role === 'student' ? "/upload-documents" : "/documents",
            "tasks": user?.role === 'student' ? "/my-tasks" : "/tasks",
            "task": user?.role === 'student' ? "/my-tasks" : "/tasks",
            "dashboard": "/dashboard",
            "home": "/dashboard",
            "students": "/students",
            "coordinators": "/coordinators"
        };

        // Combine all phrases
        const phrases = [
            ...availableTasks.map((t: any) => t.title),
            ...availableDocuments.map((d: any) => d.documentName),
            ...Object.keys(universalLinks)
        ].filter(Boolean).sort((a, b) => b.length - a.length); // Longest first

        if (phrases.length === 0) return <p className="text-xs md:text-sm leading-relaxed">{content}</p>;

        // Escape regex special chars
        const escapeRegExp = (string: string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const pattern = new RegExp(`(${phrases.map(escapeRegExp).join('|')})`, 'gi');

        const parts = content.split(pattern);

        const linkClass = isOwn
            ? "text-blue-200 underline cursor-pointer hover:text-white font-semibold"
            : "text-blue-600 dark:text-blue-400 underline cursor-pointer hover:text-blue-800 dark:hover:text-blue-300 font-semibold";

        return (
            <p className="text-xs md:text-sm leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                {parts.map((part, i) => {
                    const lowerPart = part.toLowerCase();

                    if (universalLinks[lowerPart]) {
                        return (
                            <span
                                key={i}
                                className={linkClass}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(universalLinks[lowerPart]);
                                }}
                                title={`Go to ${part}`}
                            >
                                {part}
                            </span>
                        );
                    }

                    if (taskMap.has(lowerPart)) {
                        return (
                            <span
                                key={i}
                                className={linkClass}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    const targetPath = user?.role === 'student' ? '/my-tasks' : '/tasks';
                                    navigate(`${targetPath}?highlight=${taskMap.get(lowerPart)}`);
                                }}
                                title="Go to Task"
                            >
                                {part}
                            </span>
                        );
                    }
                    if (docMap.has(lowerPart)) {
                        return (
                            <span
                                key={i}
                                className={linkClass}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    const targetPath = user?.role === 'student' ? '/upload-documents' : '/documents';
                                    navigate(`${targetPath}?highlight=${docMap.get(lowerPart)}`);
                                }}
                                title="Go to Document"
                            >
                                {part}
                            </span>
                        );
                    }
                    return part;
                })}
            </p>
        );
    };

    return (
        <div className="h-full flex-1 flex flex-col md:flex-col min-h-0 overflow-hidden pt-4 md:pt-0">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className={`${selectedConversationId ? 'hidden md:block md:mb-6' : 'mb-4 md:mb-6 shrink-0 px-4'}`}
            >
                <div>
                    <h1 className="text-2xl font-extrabold text-indigo-900 dark:text-indigo-400 flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/50 dark:to-purple-900/50 rounded-lg shadow-sm">
                            <MessageSquare className="text-indigo-600 dark:text-indigo-400" size={24} />
                        </div>
                        Messages
                    </h1>
                    <p className="text-indigo-600 dark:text-indigo-400 mt-1 ml-1 font-medium text-sm">Chat with students and coordinators</p>
                </div>
            </motion.div>

            <Card className="flex-1 min-h-0 flex overflow-hidden border border-slate-200 dark:border-slate-800 shadow-lg rounded-2xl relative bg-white dark:bg-slate-900">
                {/* Sidebar */}
                <div className={`w-full md:w-80 border-r border-slate-100 dark:border-slate-800 flex-col bg-white dark:bg-slate-900 ${selectedConversationId ? 'hidden md:flex' : 'flex'}`}>
                    <div className="p-4 border-b border-slate-100 dark:border-slate-800">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                placeholder="Search user or group..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-sm transition-all"
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar">

                        {/* Suggested Contacts Section */}
                        {suggestedContacts.length > 0 && !searchTerm && (
                            <motion.div
                                variants={sidebarContainer}
                                initial="hidden"
                                animate="show"
                                className="mb-2"
                            >
                                <div className="px-4 py-3 bg-slate-50/80 dark:bg-slate-900/90 sticky top-0 backdrop-blur-sm border-y border-slate-100 dark:border-slate-800 z-10">
                                    <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                        {user?.role === 'student' ? 'Coordinators' : 'Students'}
                                    </h3>
                                </div>
                                {suggestedContacts.map(contact => (
                                    <motion.div
                                        key={contact._id}
                                        variants={sidebarItem}
                                        onClick={() => setSelectedConversationId(contact._id)}
                                        className={`px-4 py-3 cursor-pointer transition-all flex items-center gap-3 border-l-[3px] ${selectedConversationId === contact._id ? 'bg-indigo-50/80 dark:bg-indigo-900/20 border-indigo-500 shadow-sm' : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
                                    >
                                        <div className="shrink-0">
                                            {contact.avatar ? (
                                                <img
                                                    src={contact.avatar}
                                                    alt={contact.firstName}
                                                    className="w-12 h-12 rounded-full object-cover shadow-md ring-2 ring-white dark:ring-slate-700 bg-slate-200 dark:bg-slate-800"
                                                />
                                            ) : (
                                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 dark:from-indigo-600 dark:to-purple-700 flex items-center justify-center text-white text-sm font-bold shadow-md ring-2 ring-white dark:ring-slate-700">
                                                    {contact.firstName[0]}{contact.lastName[0]}
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <p className={`text-sm font-bold ${selectedConversationId === contact._id ? 'text-indigo-900 dark:text-indigo-300' : 'text-slate-700 dark:text-slate-200'} `}>
                                                {contact.firstName} {contact.lastName}
                                            </p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 capitalize font-medium">{contact.program || contact.role}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </motion.div>
                        )}

                        <div className="px-4 py-3 bg-slate-50/80 dark:bg-slate-900/90 sticky top-0 backdrop-blur-sm border-y border-slate-100 dark:border-slate-800 z-10">
                            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Recent Conversations</h3>
                        </div>
                        <motion.div
                            variants={sidebarContainer}
                            initial="hidden"
                            animate="show"
                        >
                            {filteredConversations.map(conversation => (
                                <motion.div
                                    key={conversation.id}
                                    variants={sidebarItem}
                                    onClick={() => setSelectedConversationId(conversation.id)}
                                    className={`px-4 py-3.5 cursor-pointer transition-all border-l-4 ${selectedConversationId === conversation.id ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-500' : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50'} `}
                                >
                                    <div className="flex items-center gap-3 mb-1">
                                        <div className="shrink-0 relative">
                                            {conversation.avatar ? (
                                                <img
                                                    src={conversation.avatar}
                                                    alt={conversation.name}
                                                    className="w-10 h-10 rounded-full object-cover shadow-sm bg-slate-200 dark:bg-slate-800"
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-xs font-bold border border-indigo-200 dark:border-indigo-800/50">
                                                    {conversation.name.substring(0, 2).toUpperCase()}
                                                </div>
                                            )}
                                            {conversation.type === 'group' && (
                                                <div className="absolute -bottom-1 -right-1 bg-white dark:bg-slate-900 rounded-full p-0.5">
                                                    <div className="bg-indigo-100 dark:bg-indigo-900/50 rounded-full p-0.5">
                                                        <Users size={10} className="text-indigo-500 dark:text-indigo-400" />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start">
                                                <span className={`font-semibold text-sm truncate ${selectedConversationId === conversation.id ? 'text-indigo-900 dark:text-indigo-300' : 'text-slate-800 dark:text-slate-200'} `}>
                                                    {conversation.name}
                                                </span>
                                                <span className="text-[9px] text-indigo-500 dark:text-indigo-400 font-bold uppercase tracking-wide bg-indigo-50 dark:bg-indigo-900/30 px-1.5 py-0.5 rounded border border-indigo-100 dark:border-indigo-800 ml-2 shrink-0">
                                                    {conversation.role || 'Group'}
                                                </span>
                                            </div>
                                            <p className={`text-sm ${selectedConversationId === conversation.id ? 'text-indigo-600/80 dark:text-indigo-400/80' : 'text-slate-500 dark:text-slate-400'} truncate font-medium`}>
                                                {conversation.type === 'group' && conversation.lastMessage && !conversation.lastMessage.isOwn ? 'Someone: ' : ''}
                                                {conversation.lastMessage?.text}
                                            </p>
                                            <div className="flex justify-between items-center mt-2">
                                                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                                                    {conversation.lastMessage?.timestamp && new Date(conversation.lastMessage.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                                {conversation.unreadCount > 0 && (
                                                    <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-rose-500 rounded-full shadow-sm shadow-rose-200">
                                                        {conversation.unreadCount}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                        {
                            filteredConversations.length === 0 && !isLoading && suggestedContacts.length === 0 && (
                                <div className="p-4 text-center text-gray-400 dark:text-slate-500 text-sm">
                                    No conversations found.
                                </div>
                            )
                        }
                    </div>
                </div>

                {/* Chat Area */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className={`flex-1 flex-col bg-white dark:bg-slate-900 ${selectedConversationId ? 'flex' : 'hidden md:flex'} `}
                >
                    {selectedConversationId ? (
                        <>
                            {/* Chat Header */}
                            <div className="p-2 md:p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3 bg-white dark:bg-slate-900 sticky top-0 z-20 shadow-sm">
                                <button
                                    onClick={() => setSelectedConversationId(null)}
                                    className="md:hidden p-2 -ml-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                                >
                                    <ArrowLeft size={20} />
                                </button>
                                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 dark:from-indigo-600 dark:to-purple-700 flex items-center justify-center text-white shadow-md">
                                    {(headerDisplay.role === 'Group Chat' || headerDisplay.role.includes('Group')) ? <Users size={20} /> : <User size={20} />}
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm md:text-lg">{headerDisplay.name}</h3>
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                        <p className="text-[10px] md:text-xs text-slate-500 dark:text-slate-400 capitalize font-medium">{headerDisplay.role}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Messages List */}
                            <div className="flex-1 overflow-y-auto custom-scrollbar p-2 md:p-4 space-y-4 bg-slate-50 dark:bg-slate-950">
                                {currentMessages.length === 0 && (
                                    <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-600">
                                        <div className="w-16 h-16 bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center mb-4 text-slate-300 dark:text-slate-500">
                                            <MessageSquare size={32} />
                                        </div>
                                        <p className="text-sm font-medium">Start the conversation!</p>
                                    </div>
                                )}
                                {currentMessages.map(message => {
                                    const isOwn = message.sender._id === user?._id;
                                    return (
                                        <div key={message._id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'} items-end gap-2 mb-2`}>
                                            {!isOwn && (
                                                <div className="shrink-0 mb-[2px]">
                                                    {message.sender.avatar ? (
                                                        <img
                                                            src={message.sender.avatar}
                                                            alt={message.sender.firstName}
                                                            className="w-8 h-8 rounded-full object-cover shadow-sm bg-slate-200 dark:bg-slate-800"
                                                        />
                                                    ) : (
                                                        <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-xs font-bold border border-indigo-200 dark:border-indigo-800/50">
                                                            {message.sender.firstName?.[0]?.toUpperCase() || '?'}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                            <div className="max-w-[85%] md:max-w-[70%] relative group min-w-0">
                                                {!isOwn && selectedConversation?.type === 'group' && (
                                                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 ml-1">{message.sender.firstName}</p>
                                                )}
                                                <div className={`rounded-2xl px-3 py-2 md:px-5 md:py-3 break-words overflow-hidden shadow-sm ${isOwn ? 'bg-indigo-600 dark:bg-indigo-700 text-white rounded-br-none' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none'} `}>
                                                    {message.image && (
                                                        <div className="mb-2 -mx-3 -mt-2 md:-mx-5 md:-mt-4 relative">
                                                            <img
                                                                src={message.image}
                                                                alt="Attached"
                                                                className={`w-full max-h-60 object-cover bg-black/5 dark:bg-white/5 cursor-pointer hover:opacity-95 transition-all ${message.isSending ? 'blur-sm brightness-90' : ''}`}
                                                                onClick={() => !message.isSending && setSelectedImage(message.image || null)}
                                                            />
                                                            {message.isSending && (
                                                                <div className="absolute inset-0 flex items-center justify-center">
                                                                    <Loader2 className="animate-spin text-white drop-shadow-md" size={24} />
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}

                                                    {editingMessageId === message._id ? (
                                                        <div className="flex flex-col gap-2 min-w-[150px]">
                                                            <textarea
                                                                value={editContent}
                                                                onChange={(e) => setEditContent(e.target.value)}
                                                                className="w-full bg-white/20 dark:bg-black/20 text-inherit border-none rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-white/50 placeholder:text-white/50 resize-none custom-scrollbar"
                                                                rows={4}
                                                                autoFocus
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter' && !e.shiftKey) {
                                                                        e.preventDefault();
                                                                        handleUpdateMessage(message._id);
                                                                    }
                                                                    if (e.key === 'Escape') setEditingMessageId(null);
                                                                }}
                                                            />
                                                            <div className="flex justify-end gap-2">
                                                                <button onClick={() => setEditingMessageId(null)} className="text-xs bg-white/10 dark:bg-black/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors font-medium">Cancel</button>
                                                                <button onClick={() => handleUpdateMessage(message._id)} className="text-xs bg-white/25 dark:bg-black/25 hover:bg-white/40 px-3 py-1.5 rounded-lg transition-colors font-bold shadow-sm">Save</button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        renderMessageContent(message.content || '', isOwn)
                                                    )}
                                                </div>
                                                <div className={`flex items-center mt-1 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                                                    {isOwn && (
                                                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity mr-2">
                                                            {(!message.image || message.content) && (
                                                                <button
                                                                    onClick={() => {
                                                                        setEditingMessageId(message._id);
                                                                        setEditContent(message.content || '');
                                                                    }}
                                                                    className="text-[10px] text-indigo-500 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium"
                                                                >
                                                                    Edit
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() => handleDeleteMessage(message._id)}
                                                                className="text-[10px] text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium"
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    )}
                                                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                                                        {new Date(message.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Manila' })}
                                                    </span>
                                                </div>

                                                {/* Seen By Avatars */}
                                                {(() => {
                                                    const seenUsers = getSeenAvatarsForMessage(message._id);
                                                    if (seenUsers.length === 0) return null;

                                                    return (
                                                        <div className={`flex items-center gap-1 mt-1 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                                                            {seenUsers.map((u: any, idx) => (
                                                                <div key={idx} className="relative group/tooltip" title={`Seen by ${u.firstName}`}>
                                                                    {u.avatar ? (
                                                                        <img src={u.avatar} alt={u.firstName} className="w-3.5 h-3.5 rounded-full object-cover border border-white dark:border-slate-800 shadow-sm" />
                                                                    ) : (
                                                                        <div className="w-3.5 h-3.5 rounded-full bg-slate-300 dark:bg-slate-700 flex items-center justify-center text-[8px] text-white font-bold border border-white dark:border-slate-800">
                                                                            {u.firstName[0]}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    );
                                                })()}

                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Message Input */}
                            <div className="p-2 md:p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                                {imagePreview && (
                                    <div className="mb-4 relative inline-block animate-fade-in-up">
                                        <div className="relative rounded-xl overflow-hidden shadow-lg border border-slate-100 dark:border-slate-700 group">
                                            <img src={imagePreview} alt="Preview" className="h-24 w-auto object-cover bg-slate-50 dark:bg-slate-800" />
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                                            <button
                                                onClick={handleRemoveImage}
                                                className="absolute top-1 right-1 p-1 bg-white/90 dark:bg-black/50 text-slate-700 dark:text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white dark:hover:bg-black/70"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    </div>
                                )}
                                <form onSubmit={handleSendMessage} className="flex items-end gap-2 relative">
                                    <div className="flex-1 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 focus-within:ring-2 focus-within:ring-indigo-100 dark:focus-within:ring-indigo-900/30 focus-within:border-indigo-500 dark:focus-within:border-indigo-400 transition-all flex items-center pr-2 relative">
                                        <textarea
                                            value={messageInput}
                                            onChange={(e) => setMessageInput(e.target.value)}
                                            placeholder="Type a message..."
                                            className="w-full bg-transparent border-none focus:ring-0 py-3 pl-4 pr-10 resize-none max-h-32 min-h-[46px] text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 scrollbar-hide"
                                            rows={1}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault();
                                                    handleSendMessage(e);
                                                }
                                            }}
                                            style={{ height: 'auto' }} // TODO: Auto-resize logic if needed
                                        />
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleFileSelect}
                                            className="hidden"
                                            ref={fileInputRef}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="p-2 text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-xl transition-colors shrink-0"
                                            title="Attach Image"
                                        >
                                            <ImageIcon size={20} />
                                        </button>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={(!messageInput.trim() && !imageFile)}
                                        className="p-3 bg-indigo-600 dark:bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 dark:hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-indigo-200 dark:shadow-none transition-all hover:scale-105 active:scale-95 shrink-0"
                                    >
                                        <Send size={20} />
                                    </button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center bg-slate-50/50 dark:bg-slate-950/50 text-center p-8">
                            <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-full flex items-center justify-center mb-6 shadow-inset">
                                <MessageSquare size={48} className="text-indigo-400 dark:text-indigo-400" />
                            </div>
                            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-2">Select a Conversation</h2>
                            <p className="text-slate-500 dark:text-slate-400 max-w-xs mx-auto text-sm">
                                Choose a contact from the sidebar to start chatting or search for someone new.
                            </p>
                        </div>
                    )}
                </motion.div>

                {/* Image Modal */}
                {selectedImage && createPortal(
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 backdrop-blur-md animate-fade-in" onClick={() => setSelectedImage(null)}>
                        {/* Header Actions - Fixed Top Right */}
                        <div className="absolute top-6 right-6 flex items-center gap-4 z-50">
                            <button
                                onClick={async (e) => {
                                    e.stopPropagation();
                                    try {
                                        const response = await fetch(selectedImage);
                                        const blob = await response.blob();
                                        const url = window.URL.createObjectURL(blob);
                                        const link = document.createElement('a');
                                        link.href = url;
                                        link.download = `attachment-${Date.now()}.${blob.type.split('/')[1] || 'png'}`;
                                        document.body.appendChild(link);
                                        link.click();
                                        document.body.removeChild(link);
                                        window.URL.revokeObjectURL(url);
                                    } catch (error) {
                                        console.error('Download failed:', error);
                                        window.open(selectedImage, '_blank');
                                    }
                                }}
                                className="w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-all backdrop-blur-md"
                                title="Download"
                            >
                                <Download size={24} />
                            </button>
                            <button
                                onClick={() => setSelectedImage(null)}
                                className="w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-all backdrop-blur-md"
                                title="Close"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="relative w-full h-full flex flex-col items-center justify-center p-4" onClick={e => e.stopPropagation()}>
                            <img
                                src={selectedImage}
                                alt="Full View"
                                className="max-w-full max-h-[85vh] rounded-lg shadow-2xl object-contain bg-black/50"
                            />
                        </div>
                    </div>,
                    document.body
                )}
            </Card>
        </div>
    );
};
