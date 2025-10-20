'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Users, Link as LinkIcon, Plus, Trash2, Phone, MessageSquare, Copy, ClipboardPaste, Upload, Download, PhoneIncoming } from 'lucide-react';
import { useNeuralWeb } from '@/hooks/use-neural-web-state';
import { cn } from '@/lib/utils';

export default function ContactsWebRTC() {
  const {
    session,
    newContactName,
    setNewContactName,
    addContact,
    selectContact,
    deleteContact,
    initiateCall,
    endCall,
    simulateIncomingCall,
    createWebRTCOffer,
    createWebRTCAnswer,
    signalingData,
    copySignalingData,
    pasteAndConnect,
    messageInput,
    setMessageInput,
    sendMessage,
    chatLog,
  } = useNeuralWeb();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <Users /> Contacts & WebRTC
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input placeholder="Contact name" value={newContactName} onChange={(e) => setNewContactName(e.target.value)} className="flex-1 bg-white/5" />
          <Button onClick={addContact}><Plus className="size-4" /></Button>
        </div>

        <ScrollArea className="h-48 contact-list">
          <div className="space-y-1.5 pr-2">
            {session.contacts.length > 0 ? session.contacts.map(contact => (
              <div
                key={contact.id}
                className={cn(
                  'p-2 bg-white/5 rounded-lg border border-white/5 transition-colors cursor-pointer hover:bg-primary/10',
                  session.selectedContact?.id === contact.id && 'bg-webrtc/10 border-webrtc/50'
                )}
                onClick={() => selectContact(contact)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-semibold text-sm">{contact.name}</div>
                    <div className="font-code text-xs text-muted-foreground">{contact.id}</div>
                  </div>
                  <Button size="icon" variant="ghost" className="size-7 text-destructive" onClick={(e) => { e.stopPropagation(); deleteContact(contact.id); }}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            )) : (
              <div className="pt-16 text-center text-muted-foreground">No contacts yet</div>
            )}
          </div>
        </ScrollArea>
        
        <Separator className="my-4 bg-white/10" />

        <h3 className="text-lg font-semibold flex items-center gap-2 text-accent"><LinkIcon /> WebRTC Status</h3>
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="bg-webrtc/5 border border-webrtc/20 p-2 rounded-md">
            <div className="text-xs text-muted-foreground">Connection</div>
            <div className={cn("font-semibold", session.peerConnection?.connectionState === 'connected' ? 'text-success' : 'text-yellow-500')}>
              {session.peerConnection?.connectionState || 'disconnected'}
            </div>
          </div>
          <div className="bg-webrtc/5 border border-webrtc/20 p-2 rounded-md">
            <div className="text-xs text-muted-foreground">Data Channel</div>
            <div className={cn("font-semibold", session.dataChannel?.readyState === 'open' ? 'text-success' : 'text-yellow-500')}>
              {session.dataChannel?.readyState || 'closed'}
            </div>
          </div>
        </div>

        <Input readOnly placeholder="Select a contact..." value={session.selectedContact?.name || ''} className="bg-white/5" />
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={createWebRTCOffer}><Upload /> Create Offer</Button>
          <Button variant="outline" className="flex-1" onClick={createWebRTCAnswer}><Download /> Create Answer</Button>
        </div>

        <div className="signaling-box p-2.5 bg-black/30 rounded-lg font-code text-xs text-webrtc/80 border border-webrtc/20 overflow-auto h-24">
          {signalingData || 'Click Create Offer/Answer to generate...'}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={copySignalingData}><Copy /> Copy</Button>
          <Button variant="outline" className="flex-1" onClick={pasteAndConnect}><ClipboardPaste /> Paste & Connect</Button>
        </div>

        <Separator className="my-4 bg-white/10" />
        
        <h3 className="text-lg font-semibold flex items-center gap-2 text-primary"><MessageSquare /> Chat: <span className="text-foreground">{session.selectedContact?.name || '--'}</span></h3>
        <div className="chat-area bg-black/25 rounded-lg border border-white/5 h-64 p-2 space-y-2 overflow-auto flex flex-col">
          {chatLog.length > 0 ? chatLog.map((msg, i) => (
             <div key={i} className={cn('p-2 rounded-lg max-w-[80%] break-words', msg.direction === 'sent' ? 'bg-primary/15 self-end text-right' : 'bg-webrtc/15 self-start')}>
              <p className="text-sm">{msg.text}</p>
              <p className="text-xs text-muted-foreground mt-1">{msg.time}</p>
            </div>
          )) : <div className="m-auto text-center text-muted-foreground">Select contact and establish connection to chat</div>}
        </div>
        <div className="flex gap-2">
          <Input placeholder="Type or think message..." className="bg-white/5 flex-1" value={messageInput} onChange={e => setMessageInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()}/>
          <Button onClick={() => sendMessage()}>Send</Button>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" className="border-success/50 text-success hover:bg-success/10" onClick={initiateCall}><Phone /> Call</Button>
          <Button variant="destructive" onClick={endCall}><Phone /> End</Button>
          <Button variant="outline" className="border-yellow-500/50 text-yellow-500 hover:bg-yellow-500/10" onClick={simulateIncomingCall}><PhoneIncoming /> Simulate</Button>
        </div>
      </CardContent>
    </Card>
  );
}
