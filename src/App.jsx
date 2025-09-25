import { ExternalLink, Trash2, Moon, Sun } from "lucide-react";
import React, { useState, useEffect, useRef } from "react";
import "animate.css";
import { toast, ToastContainer } from "react-toastify";
import axios from "axios";
import moment from "moment";

const API_KEY = "AIzaSyAYon0VTqyCYp_1y0qANlbsZpZDmYhDtd4";

const App = () => {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const chatEndRef = useRef(null);

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, isTyping]);

  // Load chat
  useEffect(() => {
    const savedChat = localStorage.getItem("chatHistory");
    if (savedChat) setChat(JSON.parse(savedChat));

    const savedTheme = localStorage.getItem("chatTheme");
    if (savedTheme) setDarkMode(savedTheme === "dark");
  }, []);

  // Save chat
  useEffect(() => {
    if (chat.length > 0) {
      localStorage.setItem("chatHistory", JSON.stringify(chat));
    }
  }, [chat]);

  // Save theme
  useEffect(() => {
    localStorage.setItem("chatTheme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const createChat = async (e) => {
    try {
      e.preventDefault();
      if (!message.trim()) return;

      const newMessage = {
        sender: "me",
        message,
        createAt: new Date(),
      };
      setChat((prev) => [...prev, newMessage]);
      setMessage("");
      setIsTyping(true);

      const payload = {
        contents: {
          parts: {
            text: `Answer This in Short - ${message}`,
          },
        },
      };
      const options = {
        headers: {
          "X-goog-api-key": API_KEY,
        },
      };
      const { data } = await axios.post(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
        payload,
        options
      );

      const aiResult = data.candidates[0].content.parts[0].text;
      const newAiMessage = {
        sender: "ai",
        message: aiResult,
        createAt: new Date(),
      };

      setChat((prev) => [...prev, newAiMessage]);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-500 ${
        darkMode
          ? "bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white"
          : "bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 text-gray-900"
      }`}
    >
      {/* Header */}
      <header
        className={`sticky top-0 z-10 flex justify-between items-center px-6 py-4 shadow-lg backdrop-blur-md ${
          darkMode ? "bg-gray-900/70 border-b border-gray-700" : "bg-white/30 border-b border-white/40"
        }`}
      >
        <h1
          className={`text-xl md:text-2xl font-bold ${
            darkMode ? "text-purple-400" : "text-indigo-700"
          }`}
        >
          🤖 SONU-AI Chat
        </h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:scale-110 transition"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            onClick={() => {
              setChat([]);
              localStorage.removeItem("chatHistory");
            }}
            className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm font-medium transition"
          >
            <Trash2 size={16} /> Clear
          </button>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        {chat.map((item, index) => (
          <div key={index} className="animate__animated animate__fadeIn">
            {item.sender === "me" && (
              <div className="flex justify-start">
                <div
                  className={`px-5 py-3 rounded-2xl rounded-bl-none shadow-lg max-w-lg ${
                    darkMode
                      ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
                      : "bg-gradient-to-r from-indigo-500 to-purple-500 text-white"
                  }`}
                >
                  <p>{item.message}</p>
                  <div className="text-xs opacity-70 mt-1 text-right">
                    {moment(item.createAt).format("hh:mm A")}
                  </div>
                </div>
              </div>
            )}
            {item.sender === "ai" && (
              <div className="flex justify-end">
                <div
                  className={`px-5 py-3 rounded-2xl rounded-br-none shadow-md max-w-lg border ${
                    darkMode
                      ? "bg-gray-800/80 border-gray-700 text-gray-100"
                      : "bg-white/70 backdrop-blur-sm border-white/40 text-gray-900"
                  }`}
                >
                  <p>{item.message}</p>
                  <div className="text-xs opacity-70 mt-1 text-right">
                    {moment(item.createAt).format("hh:mm A")}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-end">
            <small className="italic animate-pulse text-gray-500">
              Typing...
            </small>
          </div>
        )}
        <div ref={chatEndRef}></div>
      </main>

      {/* Input */}
      <footer
        className={`sticky bottom-0 px-4 py-3 shadow-lg backdrop-blur-md border-t ${
          darkMode ? "bg-gray-900/70 border-gray-700" : "bg-white/60 border-white/40"
        }`}
      >
        <form className="flex items-center gap-3" onSubmit={createChat}>
          <input
            required
            className={`flex-1 rounded-full px-5 py-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400 ${
              darkMode
                ? "bg-gray-800/90 border border-gray-700 text-white placeholder-gray-400"
                : "bg-white/80 backdrop-blur-md border border-gray-300 text-gray-900"
            }`}
            placeholder="Type your message..."
            onChange={(e) => setMessage(e.target.value)}
            value={message}
          />
          <button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-purple-600 hover:to-indigo-600 text-white rounded-full p-4 transition-transform transform hover:scale-110 shadow-md">
            <ExternalLink />
          </button>
        </form>
      </footer>

      <ToastContainer />
    </div>
  );
};

export default App;
