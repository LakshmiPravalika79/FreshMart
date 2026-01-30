
import React, { useRef, useEffect } from 'react';
import { Box, IconButton, Drawer, Typography, TextField, Button, Avatar, CircularProgress } from '@mui/material';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import PersonIcon from '@mui/icons-material/Person';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import ReactMarkdown from 'react-markdown';
export default function ChatWidget({ chat, onSend, open, onOpen, onClose, loading, message, setMessage }) {
  const chatEndRef = useRef(null);
  useEffect(() => {
    if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [chat, open]);

  return (
    <>
      <IconButton onClick={onOpen} sx={{ position: 'fixed', bottom: 32, right: 32, zIndex: 2000, background: '#009688', color: '#fff', boxShadow: 3, '&:hover': { background: '#00796b' } }} size="large">
        <ChatBubbleOutlineIcon fontSize="large" />
      </IconButton>
      <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ sx: { width: 380, p: 0 } }}>
        <Box sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#f7f9fa' }}>
          <Typography variant="h6" fontWeight={700} color="#009688" mb={2}>FreshBot – AI Shopping Assistant</Typography>
          <Box sx={{ flex: 1, overflowY: 'auto', mb: 2 }}>
            {chat.map((m, i) => (
              <Box key={i} sx={{ display: 'flex', alignItems: 'flex-end', mb: 1.5, flexDirection: m.role === 'user' ? 'row-reverse' : 'row' }}>
                <Avatar sx={{ bgcolor: m.role === 'user' ? '#009688' : '#fff', color: m.role === 'user' ? '#fff' : '#009688', boxShadow: 1, ml: m.role === 'user' ? 2 : 0, mr: m.role === 'user' ? 0 : 2 }}>
                  {m.role === 'user' ? <PersonIcon /> : <SmartToyIcon />}
                </Avatar>
                <Box sx={{
                  bgcolor: m.role === 'user' ? '#e0f2f1' : '#fff',
                  color: '#222',
                  borderRadius: 2,
                  px: 2,
                  py: 1.2,
                  maxWidth: '75%',
                  boxShadow: 1,
                  fontSize: 15,
                  ml: m.role === 'user' ? 0 : 1,
                  mr: m.role === 'user' ? 1 : 0
                }}>
                  {m.role === 'user' ? m.content : <ReactMarkdown>{m.content}</ReactMarkdown>}
                </Box>
              </Box>
            ))}
            {loading && (
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                <Avatar sx={{ bgcolor: '#fff', color: '#009688', boxShadow: 1, mr: 2 }}>
                  <SmartToyIcon />
                </Avatar>
                <Box sx={{ bgcolor: '#fff', borderRadius: 2, px: 2, py: 1.2, boxShadow: 1, fontSize: 15, color: '#222' }}>
                  <CircularProgress size={18} sx={{ mr: 1 }} /> FreshBot is typing...
                </Box>
              </Box>
            )}
            <div ref={chatEndRef} />
          </Box>
          <form onSubmit={onSend} style={{ display: 'flex', gap: 8 }}>
            <TextField value={message} onChange={e => setMessage(e.target.value)} placeholder="Ask about groceries..." fullWidth size="small" disabled={loading} autoFocus />
            <Button type="submit" variant="contained" color="primary" disabled={loading}>Send</Button>
          </form>
        </Box>
      </Drawer>
    </>
  );
}
