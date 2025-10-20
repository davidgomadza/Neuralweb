'use client';

import { NeuralWebProvider } from '@/hooks/use-neural-web-state';
import Header from './header';
import NeuralInputProcessor from './neural-input-processor';
import NeuralVisualizer from './neural-visualizer';
import ContactsWebRTC from './contacts-webrtc';
import XcoverTesting from './xcover-testing';
import AppFooter from './footer';
import CallOverlay from './call-overlay';

export default function NeuralWebLayout() {
  return (
    <NeuralWebProvider>
      <div className="max-w-[1800px] mx-auto p-4 sm:p-5 my-5 rounded-xl bg-gradient-to-b from-white/5 to-white/[0.01] shadow-2xl shadow-black/40">
        <Header />

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-[320px_1fr_380px_340px] gap-4">
          <NeuralInputProcessor />
          <NeuralVisualizer />
          <ContactsWebRTC />
          <XcoverTesting />
        </div>

        <AppFooter />
      </div>
      <CallOverlay />
    </NeuralWebProvider>
  );
}
