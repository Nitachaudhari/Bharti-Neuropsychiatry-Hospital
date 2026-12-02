import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { WhatsAppChatWidget } from './WhatsAppChatWidget';

export const Layout = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen bg-[#F4F7FA] text-[#0F2C3D] font-sans selection:bg-[#0D7A7E] selection:text-white">
      <Header />
      <main className="flex-1">
        {children || <Outlet />}
      </main>
      <Footer />
      <WhatsAppChatWidget />
    </div>
  );
};
