import React, { useState, useEffect, useRef, useCallback } from 'react';
import chatbotService from '../services/chatbotService';
import API from '../api';

// Sub-component to handle the word-by-word streaming typewriter effect
const ChatMessage = ({ msg, scrollToBottom }) => {
  const [displayedText, setDisplayedText] = useState(() => {
    // If it shouldn't type (e.g., restored history), show full text immediately
    return msg.shouldType ? '' : msg.text;
  });

  useEffect(() => {
    if (!msg.shouldType) {
      setDisplayedText(msg.text);
      return;
    }

    const words = msg.text.split(' ');
    let currentWordIndex = 0;
    let currentText = '';

    const timer = setInterval(() => {
      if (currentWordIndex < words.length) {
        currentText += (currentWordIndex === 0 ? '' : ' ') + words[currentWordIndex];
        setDisplayedText(currentText);
        currentWordIndex++;
        if (scrollToBottom) {
          scrollToBottom();
        }
      } else {
        clearInterval(timer);
      }
    }, 45); // Typing speed: ~22 words per second

    return () => clearInterval(timer);
  }, [msg.text, msg.shouldType, scrollToBottom]);

  return (
    <div className={`chat-bubble-row ${msg.sender}`} data-testid={`message-${msg.sender}`}>
      {msg.sender === 'bot' && (
        <div className="chat-bubble-avatar">
          <i className="fa-solid fa-cpu" style={{ fontSize: '12px' }}></i>
        </div>
      )}
      <div className="chat-bubble">
        <p>{displayedText}</p>
        {msg.source && displayedText === msg.text && (
          <div className="msg-meta-chat">
            <span className="source-badge-chat">{msg.source}</span>
          </div>
        )}
      </div>
    </div>
  );
};

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef(null);

  const faq = [
    { question: "What is Node.js?" },
    { question: "What is React?" },
    { question: "How to earn a certificate?" },
    { question: "Tell me about HTML" }
  ];

  // Client-side mapping for instant replies (bypasses cold start delays)
  const localAnswers = [
    {
      keywords: ["react", "library", "facebook", "meta"],
      answer: "React is a popular open-source JavaScript library developed by Meta (Facebook) for building user interfaces, particularly single-page applications. It allows developers to create reusable UI components, manage component state efficiently, and render updates dynamically using a virtual DOM.",
      source: "local-faq"
    },
    {
      keywords: ["node", "runtime", "backend", "express"],
      answer: "Node.js is an open-source, cross-platform JavaScript runtime environment that executes JavaScript code outside a web browser. It runs on the V8 engine and enables developers to use JavaScript to write command-line tools and server-side scripts to deliver dynamic web content.",
      source: "local-faq"
    },
    {
      keywords: ["certif", "earn", "download", "generate"],
      answer: "You can earn a certificate by completing 100% of any course track (including all modules, sub-modules, and assignments). Once you reach 100% progress, navigate to the 'Certificates' tab where you can generate and download your personalized, verified certificate!",
      source: "local-faq"
    },
    {
      keywords: ["html", "markup", "hypertext", "tag"],
      answer: "HTML (HyperText Markup Language) is the standard markup language used to structure web pages. It uses elements and tags (such as <h1>, <p>, <div>, and <a>) to define text, images, links, and layout structures for browser rendering.",
      source: "local-faq"
    },
    {
      keywords: ["skillsphere", "lms", "platform", "this app"],
      answer: "SkillSphere is our state-of-the-art Learning Management System (LMS). It is designed to host coding curricula, track student progress, log video notes, issue certificates upon completion, and integrate AI chatbot assistance to guide your learning journey.",
      source: "local-faq"
    },
    {
      keywords: ["hi", "hello", "hey", "greetings", "good morning", "good afternoon", "good evening"],
      answer: "Hello! How can I assist you with your learning journey today? Feel free to ask about React, Node.js, certificates, or courses!",
      source: "local-faq"
    },
    {
      keywords: ["thank", "thanks", "appreciate"],
      answer: "You're very welcome! Let me know if you need anything else on your learning path. Happy learning!",
      source: "local-faq"
    },
    {
      keywords: ["help", "info", "faq", "question"],
      answer: "I'm here to help! You can ask me questions about courses, HTML, React, Node.js, certificates, or platform navigation. What would you like to know?",
      source: "local-faq"
    },
    {
      keywords: ["bye", "goodbye", "exit"],
      answer: "Goodbye! Have a wonderful day and happy learning! Come back whenever you need assistance.",
      source: "local-faq"
    }
  ];

  // Helper to find client-side matches
  const findLocalAnswer = (text) => {
    const cleaned = text.toLowerCase();
    for (const item of localAnswers) {
      if (item.keywords.some(keyword => cleaned.includes(keyword))) {
        return item;
      }
    }
    return null;
  };

  // Live Database Fetch Handlers for Intent Fulfillment
  const handleFetchProgress = async () => {
    console.log("[Chatbot API Request] Hitting API: getMyEnrollments");
    const enrollments = await API.getMyEnrollments();
    console.log("[Chatbot API Response] Data received for getMyEnrollments:", enrollments);
    
    if (!enrollments || enrollments.length === 0) {
      return {
        text: "📊 **Your Course Progress**:\n\nYou are not currently enrolled in any courses. Browse the Courses Catalog to enroll in a track or domain library and start learning!",
        source: "database"
      };
    }
    
    const lines = enrollments.map(e => {
      const courseName = e.courseId?.name || "Unknown Course";
      const rawProgress = e.progressPercentage !== undefined ? e.progressPercentage : (e.progress || 0);
      const progress = Math.min(100, Math.max(0, Math.round(rawProgress)));
      const status = e.status || "Active";
      const statusIcon = progress >= 100 ? "✅" : "⏳";
      return `${statusIcon} **${courseName}**: ${progress}% (${status})`;
    });

    return {
      text: `📊 **Your Course Progress**:\n\n${lines.join('\n')}\n\nKeep up the great work!`,
      source: "database"
    };
  };

  const handleFetchCourses = async () => {
    console.log("[Chatbot API Request] Hitting API: getCourses");
    const coursesList = await API.getCourses();
    console.log("[Chatbot API Response] Data received for getCourses:", coursesList);
    
    if (!coursesList || coursesList.length === 0) {
      return {
        text: "📚 **Available Courses**:\n\nNo courses are currently available in the catalog. Check back later!",
        source: "database"
      };
    }

    const lines = coursesList.slice(0, 10).map(c => {
      return `• **${c.name}** (${c.duration || 'N/A'})\n  *Instructor*: ${c.instructor || 'Staff'}\n  *Description*: ${c.description || 'No description available.'}`;
    });

    let header = `📚 **Available Courses (${coursesList.length})**:\n\n${lines.join('\n\n')}`;
    if (coursesList.length > 10) {
      header += `\n\n*...and ${coursesList.length - 10} more. Open the Courses Catalog tab to browse the entire collection!*`;
    }

    return {
      text: header,
      source: "database"
    };
  };

  const handleFetchProfile = async () => {
    console.log("[Chatbot Intent] Mapping 'profile' details from session token payload...");
    const token = sessionStorage.getItem('lms_token');
    if (!token) {
      return {
        text: "👤 **User Profile**:\n\nNo active session found. Please log in.",
        source: "local-state"
      };
    }

    let email = "User";
    let role = sessionStorage.getItem('lms_role') || "student";
    let id = "";

    try {
      const parts = token.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
        email = payload.email || email;
        role = payload.role || role;
        id = payload.id || id;
      }
    } catch (e) {
      console.warn("Could not decode JWT payload:", e);
    }

    let name = "LMS User";
    let registerNumber = "N/A";
    let databaseFetched = false;

    if (role === 'admin') {
      console.log("[Chatbot API Request] Hitting admin-only API: adminGetUsers");
      try {
        const usersList = await API.adminGetUsers();
        console.log("[Chatbot API Response] Data received for adminGetUsers:", usersList);
        const match = usersList.find(u => u.email.toLowerCase() === email.toLowerCase() || u._id === id);
        if (match) {
          name = match.name || name;
          registerNumber = match.registerNumber || registerNumber;
          databaseFetched = true;
        }
      } catch (err) {
        console.warn("[Chatbot Debug] Failed to fetch users list as Admin:", err);
      }
    } else {
      console.log("[Chatbot API Request] Hitting API: getMyEnrollments to verify session status");
      try {
        await API.getMyEnrollments();
      } catch (err) {
        // Safe catch
      }
    }

    const roleName = role.charAt(0).toUpperCase() + role.slice(1);
    let profileText = `👤 **Your Profile Details**:\n\n` +
      `- **Email**: ${email}\n` +
      `- **Role**: ${roleName}\n` +
      `- **Account Status**: Active`;

    if (databaseFetched || name !== "LMS User") {
      profileText += `\n- **Name**: ${name}`;
    }
    if (registerNumber !== "N/A") {
      profileText += `\n- **Register Number**: ${registerNumber}`;
    }

    return {
      text: profileText,
      source: databaseFetched ? "database" : "token"
    };
  };

  const handleFetchAssignments = async () => {
    console.log("[Chatbot API Request] Hitting API: getAssignments");
    const assignmentsList = await API.getAssignments();
    console.log("[Chatbot API Response] Data received for getAssignments:", assignmentsList);
    
    if (!assignmentsList || assignmentsList.length === 0) {
      return {
        text: "📝 **Assignments**:\n\nNo assignments found in the syllabus catalog.",
        source: "database"
      };
    }

    const lines = assignmentsList.slice(0, 10).map(a => {
      return `• **${a.title}** (Max Marks: ${a.maxMarks || 10})\n  *Task*: ${a.description || 'Complete the assignment task.'}`;
    });

    let header = `📝 **Syllabus Assignments (${assignmentsList.length})**:\n\n${lines.join('\n\n')}`;
    if (assignmentsList.length > 10) {
      header += `\n\n*...and ${assignmentsList.length - 10} more. Open your enrolled courses to complete them!*`;
    }

    return {
      text: header,
      source: "database"
    };
  };

  const handleFetchVideos = async () => {
    console.log("[Chatbot API Request] Hitting API: getVideos");
    const videosList = await API.getVideos();
    console.log("[Chatbot API Response] Data received for getVideos:", videosList);
    
    if (!videosList || videosList.length === 0) {
      return {
        text: "🎥 **Video Lectures**:\n\nNo video lectures are registered in the syllabus catalog.",
        source: "database"
      };
    }

    const lines = videosList.slice(0, 15).map(v => {
      return `• **${v.title}** (${v.duration || 'N/A'})`;
    });

    let header = `🎥 **Syllabus Video Lectures (${videosList.length})**:\n\n${lines.join('\n')}`;
    if (videosList.length > 15) {
      header += `\n\n*...and ${videosList.length - 15} more lectures are available in the learning player!*`;
    }

    return {
      text: header,
      source: "database"
    };
  };

  const handleFetchEvents = async () => {
    console.log("[Chatbot API Request] Hitting API: userGetEvents");
    const eventsList = await API.userGetEvents();
    console.log("[Chatbot API Response] Data received for userGetEvents:", eventsList);
    
    if (!eventsList || eventsList.length === 0) {
      return {
        text: "📅 **Upcoming Events**:\n\nNo upcoming events or webinars are scheduled.",
        source: "database"
      };
    }

    const lines = eventsList.map(e => {
      const eventDate = e.date ? new Date(e.date).toLocaleString() : 'N/A';
      return `• **${e.name}**\n  📅 *Date*: ${eventDate}\n  📍 *Location*: ${e.location || 'Virtual'}\n  *Description*: ${e.description || 'No description available.'}`;
    });

    return {
      text: `📅 **Upcoming Events (${eventsList.length})**:\n\n${lines.join('\n\n')}`,
      source: "database"
    };
  };

  const handleFetchQuizzes = async () => {
    console.log("[Chatbot API Request] Hitting API: getCourses to extract Quiz modules");
    const coursesList = await API.getCourses();
    console.log("[Chatbot API Response] Data received for getCourses:", coursesList);
    
    const quizCourses = coursesList.filter(c => 
      c.name.toLowerCase().includes('quiz') || 
      c.name.toLowerCase().includes('quizzes') ||
      c.description?.toLowerCase().includes('quiz')
    );

    if (quizCourses.length === 0) {
      return {
        text: "❓ **Quizzes Content**:\n\nThere are no separate standalone quiz modules in the database, but you can find custom quizzes and checkpoints nested inside each module's syllabus accordion!",
        source: "database"
      };
    }

    const lines = quizCourses.map(q => {
      return `• **${q.name}**\n  *Description*: ${q.description || 'Quiz content.'}\n  *Instructor*: ${q.instructor || 'Staff'}`;
    });

    return {
      text: `❓ **Interactive Quizzes (${quizCourses.length})**:\n\n${lines.join('\n\n')}\n\nSelect these courses in the syllabus explorer to take the quizzes!`,
      source: "database"
    };
  };

  // Helper to get time-based greeting
  const getTimeBasedGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      return "Good morning! How can I assist you with your learning journey today?";
    } else if (hour >= 12 && hour < 17) {
      return "Good afternoon! How can I assist you with your learning journey today?";
    } else if (hour >= 17 && hour < 22) {
      return "Good evening! How can I assist you with your learning journey today?";
    } else {
      return "Hello! How can I assist you with your learning journey today?";
    }
  };

  // Restore session or initialize with greeting
  const [messages, setMessages] = useState(() => {
    const saved = sessionStorage.getItem('lms_chat_history');
    return saved ? JSON.parse(saved) : [
      {
        id: 'init-msg',
        sender: 'bot',
        text: getTimeBasedGreeting(),
        isSystemGreeting: true
      }
    ];
  });

  // Save session context, scrubbing temporary typewriter flags to prevent typing history on refresh
  useEffect(() => {
    const cleaned = messages.map(m => {
      if (m.shouldType) {
        const { shouldType, ...rest } = m;
        return rest;
      }
      return m;
    });
    sessionStorage.setItem('lms_chat_history', JSON.stringify(cleaned));
  }, [messages]);

  // Scroll callback
  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  // Trigger scroll on state changes
  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, isOpen, scrollToBottom]);

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputValue;
    if (!text.trim()) return;

    // Add user message
    const userMsgId = `user-${Date.now()}`;
    const newMessages = [...messages, { id: userMsgId, sender: 'user', text }];
    setMessages(newMessages);
    if (!textToSend) setInputValue('');

    // Trigger AI response with typing status
    setIsTyping(true);

    const cleanedText = text.toLowerCase().trim();
    console.log(`[Chatbot Intent] Checking input text: "${text}"`);
    
    // 1. Intent Detection
    let intent = null;
    if (cleanedText.includes('progress')) {
      intent = 'progress';
    } else if (cleanedText.includes('profile') || cleanedText.includes('my account') || cleanedText.includes('who am i')) {
      intent = 'profile';
    } else if (cleanedText.includes('assignment')) {
      intent = 'assignments';
    } else if (cleanedText.includes('video') || cleanedText.includes('tutorial') || cleanedText.includes('lecture')) {
      intent = 'videos';
    } else if (cleanedText.includes('quiz') || cleanedText.includes('quizzes')) {
      intent = 'quizzes';
    } else if (cleanedText.includes('event') || cleanedText.includes('webinar')) {
      intent = 'events';
    } else if (cleanedText.includes('course') || cleanedText.includes('catalog') || cleanedText.includes('classes')) {
      intent = 'courses';
    }

    if (intent) {
      console.log(`[Chatbot Intent] Matched intent: "${intent}"`);
      try {
        let resultMsg = null;
        if (intent === 'progress') {
          resultMsg = await handleFetchProgress();
        } else if (intent === 'courses') {
          resultMsg = await handleFetchCourses();
        } else if (intent === 'profile') {
          resultMsg = await handleFetchProfile();
        } else if (intent === 'assignments') {
          resultMsg = await handleFetchAssignments();
        } else if (intent === 'videos') {
          resultMsg = await handleFetchVideos();
        } else if (intent === 'events') {
          resultMsg = await handleFetchEvents();
        } else if (intent === 'quizzes') {
          resultMsg = await handleFetchQuizzes();
        }

        setIsTyping(false);
        if (resultMsg) {
          setMessages((prev) => [
            ...prev,
            {
              id: `bot-${Date.now()}`,
              sender: 'bot',
              text: resultMsg.text,
              source: resultMsg.source,
              shouldType: true
            }
          ]);
        }
        return;
      } catch (err) {
        console.error(`[Chatbot Intent Error] Failed to fetch database data for "${intent}":`, err);
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            sender: 'bot',
            text: `⚠️ I encountered an error while trying to fetch your live ${intent} details from the database: ${err.message}. Please check if the API environment is set correctly.`,
            shouldType: true
          }
        ]);
        return;
      }
    }

    // 2. Client-side FAQ matching (bypasses cold start delays)
    const localMatch = findLocalAnswer(text);
    if (localMatch) {
      console.log(`[Chatbot FAQ] Local FAQ match found for: "${text}"`);
      setTimeout(() => {
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            sender: 'bot',
            text: localMatch.answer,
            source: localMatch.source,
            shouldType: true
          }
        ]);
      }, 700);
      return;
    }

    // 3. Fallback to server AI /helper/chat
    console.log(`[Chatbot Dynamic] Querying backend helper chat API for: "${text}"`);
    try {
      const response = await chatbotService.sendMessage(text);
      console.log(`[Chatbot Dynamic] Reply received:`, response);
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        { 
          id: `bot-${Date.now()}`, 
          sender: 'bot', 
          text: response.reply || "I didn't receive a response.",
          source: response.source || 'dynamic',
          shouldType: true
        }
      ]);
    } catch (error) {
      console.error(`[Chatbot Dynamic Error] Backend helper API failure:`, error);
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        { 
          id: `bot-${Date.now()}`, 
          sender: 'bot', 
          text: "I'm sorry, I couldn't reach the live AI service right now. Please try asking about React, Node.js, or how to earn certificates, or try again later!",
          shouldType: true
        }
      ]);
    }
  };

  const handleClearChat = () => {
    if (window.confirm("Are you sure you want to clear your chat history?")) {
      const initial = [
        {
          id: 'init-msg',
          sender: 'bot',
          text: getTimeBasedGreeting(),
          isSystemGreeting: true
        }
      ];
      setMessages(initial);
      sessionStorage.setItem('lms_chat_history', JSON.stringify(initial));
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSendMessage();
  };

  return (
    <div className="ai-chat-widget-container">
      {/* Dynamic Style Injection */}
      <style>{`
        .ai-chat-widget-container {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 99999;
          font-family: 'Space Grotesk', 'Outfit', -apple-system, BlinkMacSystemFont, sans-serif;
        }

        /* FAB Button */
        .ai-chat-fab {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: linear-gradient(135deg, #7c3aed 0%, #ec4899 100%);
          border: none;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 8px 24px rgba(124, 58, 237, 0.35);
          position: relative;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          outline: none;
        }

        .ai-chat-fab:hover {
          transform: scale(1.08) translateY(-2px);
          box-shadow: 0 12px 28px rgba(124, 58, 237, 0.45);
        }

        .ai-chat-fab:active {
          transform: scale(0.95);
        }

        .ai-chat-fab.active {
          background: #09090b;
          box-shadow: 0 8px 24px rgba(9, 9, 11, 0.2);
        }

        .fab-pulse-ring {
          position: absolute;
          top: -4px;
          left: -4px;
          right: -4px;
          bottom: -4px;
          border-radius: 50%;
          border: 2px solid rgba(124, 58, 237, 0.3);
          animation: fabPulse 2s cubic-bezier(0.24, 0, 0.38, 1) infinite;
          pointer-events: none;
        }

        /* Chat Window with rich Dual-Tone Shadow Glow */
        .ai-chat-window {
          position: absolute;
          bottom: 72px;
          right: 0;
          width: 360px;
          height: 500px;
          background: #ffffff;
          border-radius: 20px;
          border: 1px solid rgba(241, 245, 249, 0.8);
          box-shadow: 0 20px 50px -12px rgba(124, 58, 237, 0.25), 0 0 40px rgba(236, 72, 153, 0.1);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          transform-origin: bottom right;
          animation: slideUpChat 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }

        @keyframes slideUpChat {
          from {
            opacity: 0;
            transform: scale(0.8) translateY(30px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        /* Header Glassmorphism */
        .ai-chat-header {
          padding: 16px 20px;
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(241, 245, 249, 0.6);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .ai-chat-header-info {
          display: flex;
          align-items: center;
          gap: 12px;
          text-align: left;
        }

        .ai-bot-avatar {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          background: rgba(124, 58, 237, 0.08);
          color: #7c3aed;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        .ai-bot-status-dot {
          position: absolute;
          bottom: -2px;
          right: -2px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: #10b981;
          border: 1.5px solid #ffffff;
          animation: statusPulse 1.5s infinite;
        }

        .ai-chat-header-info h3 {
          font-size: 0.95rem;
          font-weight: 700;
          color: #09090b;
          margin: 0;
        }

        .ai-chat-header-info span {
          font-size: 0.725rem;
          color: #71717a;
          display: block;
          margin-top: 2px;
        }

        .ai-chat-close {
          background: transparent;
          border: none;
          color: #a1a1aa;
          cursor: pointer;
          padding: 4px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          outline: none;
        }

        .ai-chat-close:hover {
          background: #f8fafc;
          color: #ef4444;
        }

        /* Chat Logs */
        .ai-chat-logs {
          flex: 1;
          padding: 20px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 14px;
          background-color: #f8fafc;
          scrollbar-width: thin;
        }

        .ai-chat-logs::-webkit-scrollbar {
          width: 5px;
        }
        .ai-chat-logs::-webkit-scrollbar-track {
          background: transparent;
        }
        .ai-chat-logs::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }

        .chat-bubble-row {
          display: flex;
          gap: 8px;
          max-width: 85%;
          align-items: flex-end;
          text-align: left;
          animation: fadeInMsg 0.25s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }

        @keyframes fadeInMsg {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .chat-bubble-row.bot {
          align-self: flex-start;
        }

        .chat-bubble-row.user {
          align-self: flex-end;
          flex-direction: row-reverse;
          max-width: 80%;
        }

        .chat-bubble-avatar {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: rgba(124, 58, 237, 0.1);
          color: #7c3aed;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-bottom: 2px;
          font-size: 10px;
        }

        .chat-bubble {
          padding: 10px 14px;
          border-radius: 16px;
          font-size: 0.85rem;
          line-height: 1.45;
          position: relative;
        }

        .bot .chat-bubble {
          background: #ffffff;
          color: #1f2937;
          border-bottom-left-radius: 4px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
          border: 1px solid #f1f5f9;
        }

        .user .chat-bubble {
          background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
          color: #ffffff;
          border-bottom-right-radius: 4px;
          box-shadow: 0 4px 10px rgba(124, 58, 237, 0.15);
        }

        .chat-bubble p {
          margin: 0;
          white-space: pre-line;
        }

        /* Suggestions Container */
        .chat-suggestions-container {
          margin-top: 6px;
          animation: fadeIn 0.4s ease-out;
          text-align: left;
        }

        .suggestions-title {
          display: block;
          font-size: 0.75rem;
          font-weight: 700;
          color: #71717a;
          margin-bottom: 8px;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }

        .suggestions-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .suggestion-pill {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          color: #4b5563;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 0.775rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          font-family: inherit;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
          outline: none;
        }

        .suggestion-pill:hover {
          border-color: #7c3aed;
          color: #7c3aed;
          background: rgba(124, 58, 237, 0.03);
          transform: translateY(-1px);
        }

        /* Typing Indicator Animation */
        .typing-bubble {
          padding: 12px 16px !important;
        }

        .typing-dots {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .typing-dots span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background-color: #a1a1aa;
          display: inline-block;
          animation: typingBounce 1.4s infinite ease-in-out both;
        }

        .typing-dots span:nth-child(1) {
          animation-delay: -0.32s;
        }

        .typing-dots span:nth-child(2) {
          animation-delay: -0.16s;
        }

        /* Footer Input Area Glassmorphism */
        .ai-chat-footer {
          padding: 12px 16px;
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-top: 1px solid rgba(241, 245, 249, 0.6);
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .ai-chat-footer input {
          flex: 1;
          padding: 10px 14px;
          border-radius: 12px;
          border: 1.5px solid #e2e8f0;
          font-size: 0.85rem;
          outline: none;
          background-color: #ffffff;
          color: #09090b;
          font-family: inherit;
          transition: border-color 0.2s ease;
        }

        .ai-chat-footer input:focus {
          border-color: #7c3aed;
        }

        .ai-chat-footer button {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: #7c3aed;
          border: none;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
          flex-shrink: 0;
          outline: none;
        }

        .ai-chat-footer button:hover:not(:disabled) {
          background: #6d28d9;
          transform: scale(1.05);
        }

        .ai-chat-footer button:disabled {
          background: #f1f5f9;
          color: #a1a1aa;
          cursor: not-allowed;
        }

        .msg-meta-chat {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 9px;
          margin-top: 6px;
          opacity: 0.6;
          gap: 12px;
        }

        .user .msg-meta-chat {
          color: rgba(255, 255, 255, 0.8);
        }

        .bot .msg-meta-chat {
          color: #71717a;
        }

        .source-badge-chat {
          background: rgba(124, 58, 237, 0.1);
          color: #7c3aed;
          padding: 1px 4px;
          border-radius: 4px;
          font-weight: 600;
          font-size: 8px;
          text-transform: uppercase;
        }

        body.dark .source-badge-chat {
          background: rgba(167, 139, 250, 0.15);
          color: #a78bfa;
        }

        /* Keyframes animations */
        @keyframes fabPulse {
          0% { transform: scale(0.95); opacity: 0.8; }
          50% { transform: scale(1.15); opacity: 0; }
          100% { transform: scale(0.95); opacity: 0; }
        }

        @keyframes statusPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }

        @keyframes typingBounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1); }
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Mobile Responsiveness Styles */
        @media (max-width: 480px) {
          .ai-chat-widget-container {
            bottom: 16px;
            right: 16px;
          }
          .ai-chat-window {
            width: calc(100vw - 32px);
            height: calc(100vh - 120px);
            max-height: 520px;
            bottom: 68px;
            border-radius: 16px;
          }
        }

        /* ── Theme compatibility (data-theme and body.dark overrides) ── */
        [data-theme='dark'] .ai-chat-window,
        body.dark .ai-chat-window {
          background: #18181b;
          border-color: #27272a;
          box-shadow: 0 20px 50px -12px rgba(0, 0, 0, 0.5);
        }

        [data-theme='dark'] .ai-chat-header,
        body.dark .ai-chat-header {
          background: rgba(24, 24, 27, 0.85);
          border-bottom-color: rgba(39, 39, 42, 0.6);
        }

        [data-theme='dark'] .ai-chat-header-info h3,
        body.dark .ai-chat-header-info h3 {
          color: #fafafa;
        }

        [data-theme='dark'] .ai-chat-header-info span,
        body.dark .ai-chat-header-info span {
          color: #a1a1aa;
        }

        [data-theme='dark'] .ai-bot-avatar,
        body.dark .ai-bot-avatar {
          background: rgba(139, 92, 246, 0.15);
          color: #a78bfa;
        }

        [data-theme='dark'] .ai-bot-status-dot,
        body.dark .ai-bot-status-dot {
          border-color: #18181b;
        }

        [data-theme='dark'] .ai-chat-close:hover,
        body.dark .ai-chat-close:hover {
          background: #27272a;
        }

        [data-theme='dark'] .ai-chat-logs,
        body.dark .ai-chat-logs {
          background-color: #09090b;
        }

        [data-theme='dark'] .bot .chat-bubble,
        body.dark .bot .chat-bubble {
          background: #18181b;
          color: #e4e4e7;
          border-color: #27272a;
          box-shadow: none;
        }

        [data-theme='dark'] .user .chat-bubble,
        body.dark .user .chat-bubble {
          background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
        }

        [data-theme='dark'] .suggestion-pill,
        body.dark .suggestion-pill {
          background: #18181b;
          border-color: #27272a;
          color: #d1d5db;
        }

        [data-theme='dark'] .suggestion-pill:hover,
        body.dark .suggestion-pill:hover {
          border-color: #a78bfa;
          color: #a78bfa;
          background: rgba(139, 92, 246, 0.05);
        }

        [data-theme='dark'] .ai-chat-footer,
        body.dark .ai-chat-footer {
          background: rgba(24, 24, 27, 0.85);
          border-top-color: rgba(39, 39, 42, 0.6);
        }

        [data-theme='dark'] .ai-chat-footer input,
        body.dark .ai-chat-footer input {
          background-color: #1e293b !important;
          border-color: #334155 !important;
          color: #f8fafc !important;
        }

        [data-theme='dark'] .ai-chat-footer input:focus,
        body.dark .ai-chat-footer input:focus {
          border-color: #8b5cf6 !important;
        }

        [data-theme='dark'] .ai-chat-footer button,
        body.dark .ai-chat-footer button {
          background: #8b5cf6;
        }

        [data-theme='dark'] .ai-chat-footer button:hover:not(:disabled),
        body.dark .ai-chat-footer button:hover:not(:disabled) {
          background: #7c3aed;
        }

        [data-theme='dark'] .ai-chat-footer button:disabled,
        body.dark .ai-chat-footer button:disabled {
          background: #27272a;
          color: #52525b;
        }
      `}</style>

      {/* Floating Action Button */}
      <button 
        id="ai-chat-fab-btn"
        className={`ai-chat-fab ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open AI Assistant"
      >
        {isOpen ? (
          <i className="fa-solid fa-xmark" style={{ fontSize: '24px' }}></i>
        ) : (
          <i className="fa-solid fa-comments" style={{ fontSize: '24px' }}></i>
        )}
        <span className="fab-pulse-ring"></span>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="ai-chat-window" id="ai-chat-window-el">
          {/* Header */}
          <div className="ai-chat-header">
            <div className="ai-chat-header-info">
              <div className="ai-bot-avatar">
                <i className="fa-solid fa-cpu" style={{ fontSize: '18px' }}></i>
                <span className="ai-bot-status-dot"></span>
              </div>
              <div>
                <h3>FluxAI Helper</h3>
                <span>AI Assistant • Online</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button 
                id="ai-chat-clear-btn" 
                className="ai-chat-close" 
                onClick={handleClearChat} 
                aria-label="Clear Chat"
                title="Clear Chat History"
                style={{ padding: '4px', cursor: 'pointer', background: 'transparent', border: 'none' }}
              >
                <i className="fa-solid fa-trash-can" style={{ fontSize: '15px' }}></i>
              </button>
              <button id="ai-chat-close-btn" className="ai-chat-close" onClick={() => setIsOpen(false)} aria-label="Close Chat">
                <i className="fa-solid fa-xmark" style={{ fontSize: '18px' }}></i>
              </button>
            </div>
          </div>

          {/* Messages Logs */}
          <div className="ai-chat-logs">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} msg={msg} scrollToBottom={scrollToBottom} />
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="chat-bubble-row bot" id="ai-chat-typing-indicator">
                <div className="chat-bubble-avatar">
                  <i className="fa-solid fa-cpu" style={{ fontSize: '12px' }}></i>
                </div>
                <div className="chat-bubble typing-bubble">
                  <div className="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Suggestions Pills */}
            {!isTyping && messages.length > 0 && (
              (messages[messages.length - 1].isSystemGreeting || 
               messages[messages.length - 1].text.includes("reach the live AI service") ||
               messages[messages.length - 1].text.includes("try asking one of these questions") ||
               messages[messages.length - 1].text.toLowerCase().includes("how can i assist") ||
               messages[messages.length - 1].source === 'fallback' ||
               messages[messages.length - 1].text.includes("LearnX Helper")) && (
                <div className="chat-suggestions-container" id="ai-chat-suggestions">
                  <span className="suggestions-title">Quick Questions:</span>
                  <div className="suggestions-grid">
                    {faq.map((item, idx) => (
                      <button 
                        key={idx} 
                        id={`ai-chat-suggestion-pill-${idx}`}
                        className="suggestion-pill"
                        onClick={() => handleSendMessage(item.question)}
                      >
                        {item.question}
                      </button>
                    ))}
                  </div>
                </div>
              )
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <div className="ai-chat-footer">
            <input 
              id="ai-chat-input-field"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask me something..."
              disabled={isTyping}
            />
            <button 
              id="ai-chat-send-btn"
              onClick={() => handleSendMessage()} 
              disabled={isTyping || !inputValue.trim()}
              aria-label="Send message"
            >
              <i className="fa-solid fa-paper-plane" style={{ fontSize: '16px' }}></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
