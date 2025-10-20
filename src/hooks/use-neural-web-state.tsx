'use client';
import { createContext, useContext, useState, useRef, useEffect, useCallback, type ReactNode } from 'react';
import { useToast } from '@/hooks/use-toast';
import { decodeNeuralCommands, type DecodeNeuralCommandsOutput } from '@/ai/flows/decode-neural-commands';
import { synthesizeVoiceFromDecodedThought } from '@/ai/flows/synthesize-voice-from-decoded-thought';
import { APP_CODES, IMPULSE_MAP, XCOVER_KEY_CODES } from '@/lib/neural-constants';

// ========== TYPES ==========

type LogEntry = {
  time: string;
  icon: string;
  message: string;
};

type Contact = {
  id: string;
  name: string;
  token: string;
  created: number;
};

type SessionState = {
  attachedDA: boolean;
  calibrated: boolean;
  streaming: boolean;
  neuralSyncLevel: number;
  lastImpulse: number;
  lastActionPotential: number;
  contacts: Contact[];
  selectedContact: Contact | null;
  peerConnection: RTCPeerConnection | null;
  dataChannel: RTCDataChannel | null;
  localOffer: RTCSessionDescription | null;
  localAnswer: RTCSessionDescription | null;
  inCall: boolean;
};

type CallState = {
  show: boolean;
  callerName: string;
  status: string;
  type: 'incoming' | 'outgoing' | null;
};

type Message = {
  type: string;
  text: string;
  direction: 'sent' | 'received';
  timestamp: number;
  time: string;
};

type AppMatch = {
  code: number;
  name: string;
  impulse: number;
  diff: number;
  confidence: number;
};


// ========== DIGITAL ANALOGUE CODEC CLASS ==========

class DigitalAnalogueCodec {
  attached = false;
  calibrated = false;
  signalStrength = 0;
  interferenceLevel = 0;
  status = '⚪ Disconnected';
  private encodingMatrix: number[];
  private log: (element: 'system' | 'prototype', message: string, type?: string) => void;
  private updateStatusCallback: (status: string) => void;

  constructor(logFunction: any, updateStatusCallback: (status: string) => void) {
    this.log = logFunction;
    this.updateStatusCallback = updateStatusCallback;
    this.encodingMatrix = Array.from({ length: 16 }, (_, i) => Math.sin(i * 0.618033) * 1000 + Math.cos(i * 1.414213) * 500);
  }

  private updateStatus() {
    let newStatus = '⚪ Disconnected';
    if (this.attached) {
      newStatus = `🟢 Connected • ${Math.round(this.signalStrength)}%`;
      if (this.calibrated) {
        newStatus = `🟢 Calibrated • ${Math.round(this.signalStrength)}% • I:${this.interferenceLevel.toFixed(1)}%`;
      }
    }
    this.status = newStatus;
    this.updateStatusCallback(newStatus);
  }

  attach = () => {
    this.attached = true;
    this.signalStrength = Math.random() * 30 + 70;
    this.log('system', 'DAC attached successfully', 'success');
    this.updateStatus();
    return true;
  };

  detach = () => {
    this.attached = false;
    this.calibrated = false;
    this.signalStrength = 0;
    this.log('system', 'DAC detached', 'warning');
    this.updateStatus();
  };

  calibrate = () => {
    if (!this.attached) {
      this.log('system', 'Cannot calibrate: DAC not attached', 'error');
      return false;
    }
    this.log('system', 'Calibrating DAC...', 'info');
    setTimeout(() => {
      this.calibrated = true;
      this.interferenceLevel = Math.random() * 5;
      this.log('system', `Calibration complete • Interference: ${this.interferenceLevel.toFixed(2)}%`, 'success');
      this.updateStatus();
    }, 1500);
    return true;
  };

  encode = (neuralSignal: number, frequency: number, txPower: number) => {
    if (!this.attached) return null;
    const baseCode = neuralSignal % 100000;
    const freqModulation = Math.floor(frequency * 1.5);
    const powerAmplification = txPower * 100;
    const encoded = (baseCode * freqModulation + powerAmplification) % 1000000;
    const matrixIndex = encoded % this.encodingMatrix.length;
    const finalCode = Math.abs(Math.round(encoded + this.encodingMatrix[matrixIndex]));
    this.signalStrength = Math.min(100, this.signalStrength + Math.random() * 2 - 1);
    this.updateStatus();
    return { encodedSignal: finalCode };
  };

  transmit = (encodedData: any, targetKeyCode: string, updateMeter: (val: number) => void) => {
    if (!this.attached || !this.calibrated) {
      this.log('system', 'Transmission failed: DAC not ready', 'error');
      return { success: false, error: 'DAC_NOT_READY' };
    }
    const transmissionDelay = 50 + Math.random() * 100;
    const successProbability = this.signalStrength / 100 * (1 - this.interferenceLevel / 100);
    setTimeout(() => {
      if (Math.random() < successProbability) {
        this.log('system', `✅ TX Success: ${targetKeyCode}`, 'success');
        updateMeter(this.signalStrength);
      } else {
        this.log('system', `⚠️ TX Degraded: ${Math.round(successProbability * 100)}%`, 'warning');
      }
    }, transmissionDelay);
    return { success: true, quality: successProbability * 100 };
  };
}

// ========== CONTEXT AND PROVIDER ==========

const NeuralWebContext = createContext<any>(null);

export function NeuralWebProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  
  // State
  const [session, setSession] = useState<SessionState>({
    attachedDA: false, calibrated: false, streaming: false, neuralSyncLevel: 0, lastImpulse: 0,
    lastActionPotential: 0, contacts: [], selectedContact: null, peerConnection: null,
    dataChannel: null, localOffer: null, localAnswer: null, inCall: false,
  });
  const [callState, setCallState] = useState<CallState>({ show: false, callerName: '', status: '', type: null });
  const [thoughtInput, setThoughtInput] = useState('');
  const [newContactName, setNewContactName] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [txPower, setTxPower] = useState('5');
  const [neuralFreq, setNeuralFreq] = useState('50');
  const [neuralMeterValue, setNeuralMeterValue] = useState(0);
  const [signalingData, setSignalingData] = useState('');
  const [apps, setApps] = useState<AppMatch[]>([]);
  const [codecStatus, setCodecStatus] = useState('⚪ Disconnected');
  
  // Logs
  const [aanicLog, setAanicLog] = useState('🟢 AANIC ready...');
  const [cnbLog, setCnbLog] = useState('🟡 CNB ready...');
  const [systemLog, setSystemLog] = useState('🟢 [INIT] Neural-WebRTC system initialized.');
  const [prototypeLog, setPrototypeLog] = useState('🟢 Xcover ready...');
  const [chatLog, setChatLog] = useState<Message[]>([]);

  // Refs
  const waveCanvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const log = useCallback((element: 'system' | 'prototype' | 'aanic' | 'cnb', message: string, type = 'info') => {
      const time = new Date().toLocaleTimeString();
      const icons: { [key: string]: string } = { info: '🔵', success: '🟢', warning: '🟡', error: '🔴', test: '🧪', webrtc: '🌐', neural: '🧠' };
      const icon = icons[type] || icons.info;
      const line = `${time} ${icon} ${message}`;
      const updater = (prev: string) => line + '<br>' + prev.split('<br>').slice(0, 50).join('<br>');

      switch (element) {
        case 'system': setSystemLog(updater); break;
        case 'prototype': setPrototypeLog(updater); break;
        case 'aanic': setAanicLog(updater); break;
        case 'cnb': setCnbLog(updater); break;
      }
    }, []);

  const codecRef = useRef(new DigitalAnalogueCodec(log, setCodecStatus));

  // ========== LIFECYCLE & INITIALIZATION ==========

  useEffect(() => {
    // Load contacts
    try {
      const stored = localStorage.getItem('augvt_contacts');
      if (stored) {
        setSession(s => ({ ...s, contacts: JSON.parse(stored) }));
      }
    } catch (e) { console.error("Failed to load contacts", e); }
    
    // Init log
    log('system', 'AugVT Neural Interface V3.0', 'success');
    log('system', 'AANIC/CNB processors online', 'success');
    log('system', 'WebRTC engine initialized', 'success');
    playGeneratedVoice('Neural interface ready.');

    // Audio element for TTS
    audioRef.current = new Audio();

    // Canvas setup
    const canvas = waveCanvasRef.current;
    if (canvas) {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.scale(dpr, dpr);
        }
    }
  }, [log]);

  useEffect(() => {
    if (session.contacts.length > 0) {
      localStorage.setItem('augvt_contacts', JSON.stringify(session.contacts));
    }
  }, [session.contacts]);

  // ========== CORE LOGIC ==========

  const drawWave = useCallback((seedStr: string) => {
    const canvas = waveCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    
    ctx.clearRect(0, 0, w, h);
    
    const seed = (seedStr || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const frequency = parseFloat(neuralFreq);
    const syncLevel = session.neuralSyncLevel / 100;

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = `rgba(110, 231, 183, ${0.7 + syncLevel * 0.3})`;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const t = x / w;
      const wave1 = Math.sin(t * frequency * 0.5 + seed * 0.0001) * (h * 0.15);
      const wave2 = Math.sin(t * frequency * 0.3 + seed * 0.00007) * (h * 0.08);
      const y = h * 0.5 + wave1 + wave2;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }, [neuralFreq, session.neuralSyncLevel]);

  const playGeneratedVoice = useCallback(async (text: string) => {
    if (!text || !audioRef.current) return;
    log('system', `Synthesizing voice for: "${text}"`, 'neural');
    try {
      const { audioDataUri } = await synthesizeVoiceFromDecodedThought({ decodedThought: text });
      audioRef.current.src = audioDataUri;
      audioRef.current.play();
      log('system', '🔊 Voice synthesized', 'success');
    } catch (error) {
      log('system', 'Voice synthesis failed', 'error');
      console.error(error);
    }
  }, [log]);
  
  // ========== HANDLERS ==========

  const handleDecode = useCallback(() => {
    const text = thoughtInput.trim();
    if (!text) return toast({ title: "Input Required", description: "Enter a thought to process.", variant: 'destructive' });
    log('aanic', `Processing: "${text}"`, 'neural');
    
    // Simulate AANIC processing from original JS
    let charSum = 0;
    for (let i = 0; i < text.length; i++) charSum += text.charCodeAt(i);
    const detected = Math.abs(Math.round((charSum / text.length) * 1.3 + text.length * 2.7));
    const actionPotential = Math.round(detected * 1.35 * (parseFloat(neuralFreq)/50) + 25);
    const expectedAP = detected * 1.35 + 25;
    const deviation = Math.abs(actionPotential - expectedAP);
    const syncLevel = Math.max(0, 100 - (deviation / 50 * 100));

    setSession(s => ({...s, lastImpulse: detected, lastActionPotential: actionPotential, neuralSyncLevel: syncLevel }));
    
    log('aanic', `Impulse:${detected} AP:${actionPotential}mV Sync:${syncLevel.toFixed(0)}%`, 'info');
    
    // Render apps based on processing
    const matches = Object.entries(IMPULSE_MAP).map(([appCode, impulse]) => ({
        code: parseInt(appCode), name: APP_CODES[parseInt(appCode)], impulse: impulse,
        diff: Math.abs(impulse - (actionPotential / 1.35 - 25)),
        confidence: Math.max(0, 100 - Math.abs(impulse - (actionPotential / 1.35 - 25)) * 2)
      })).sort((a, b) => a.diff - b.diff).slice(0, 5);
    setApps(matches);
    
    drawWave(text);
  }, [thoughtInput, toast, log, neuralFreq, drawWave]);

  const handleCnb = useCallback(() => {
    const codec = codecRef.current;
    if (!codec.attached) return log('cnb', 'CNB ERROR: DAC not attached', 'error');
    log('cnb', 'CNB vector convergence...', 'info');
    const convergenceCode = (Math.random() * 1000000) | 0;
    log('cnb', `CNB Code: ${convergenceCode}`, 'success');
  }, [log]);

  const runApp = useCallback((code: number, name: string) => {
    log('system', `[EXEC] ${name}`, 'neural');
    const xcoverCmd = Object.values(XCOVER_KEY_CODES).find(c => c.action.toLowerCase().includes(name.toLowerCase()));
    if(xcoverCmd) log('system', `[XCOVER] ${xcoverCmd.action} [${xcoverCmd.code}]`, 'success');
  }, [log]);

  const handleNeuralAction = useCallback(async () => {
    const thought = thoughtInput.trim();
    if (!thought) return toast({ title: "Input Required", description: "Enter a thought to execute.", variant: 'destructive' });
    log('system', `[NEURAL ACTION] Processing: "${thought}"`, 'neural');
    
    try {
      const decoded: DecodeNeuralCommandsOutput = await decodeNeuralCommands({ thought });
      log('system', `Decoded action: ${decoded.action}`, 'success');
      
      switch (decoded.action) {
        case 'call':
          const contactToCall = session.contacts.find(c => c.name.toLowerCase() === decoded.contactName?.toLowerCase());
          if (contactToCall) {
            selectContact(contactToCall);
            initiateCall(contactToCall);
            playGeneratedVoice(`Calling ${contactToCall.name}`);
          } else {
            log('system', `Contact '${decoded.contactName}' not found`, 'warning');
          }
          break;
        case 'send_message':
          if (session.dataChannel?.readyState === 'open') {
            sendMessage(decoded.messageContent);
            playGeneratedVoice('Message sent.');
          } else {
            log('system', 'Cannot send message - not connected', 'warning');
          }
          break;
        case 'open_app':
          const app = Object.entries(APP_CODES).find(([_, name]) => name.toLowerCase().includes(decoded.appName?.toLowerCase() || ''));
          if (app) {
             runApp(parseInt(app[0]), app[1]);
             playGeneratedVoice(`Opening ${app[1]}`);
          } else {
            log('system', `App '${decoded.appName}' not found`, 'warning');
          }
          break;
        default:
          log('system', `Unknown action: ${decoded.action}`, 'warning');
          handleDecode(); // Fallback to AANIC
      }
    } catch (e) {
      log('system', 'Neural decoding failed.', 'error');
      console.error(e);
      handleDecode(); // Fallback
    }
  }, [thoughtInput, log, toast, session.contacts, session.dataChannel, handleDecode, runApp, playGeneratedVoice]);

  const addContact = () => {
    const name = newContactName.trim();
    if (!name) return;
    const newContact: Contact = { id: 'CT-' + Math.random().toString(36).substr(2, 6), name, token: 'AUGVT-' + Math.random().toString(36).substr(2, 8).toUpperCase(), created: Date.now() };
    setSession(s => ({ ...s, contacts: [...s.contacts, newContact] }));
    setNewContactName('');
    log('system', `Contact added: ${name}`, 'success');
  };

  const deleteContact = (id: string) => {
    if (confirm('Delete this contact?')) {
      setSession(s => ({ ...s, contacts: s.contacts.filter(c => c.id !== id)}));
      log('system', 'Contact deleted', 'warning');
    }
  }

  const selectContact = (contact: Contact) => {
    setSession(s => ({ ...s, selectedContact: contact }));
    log('system', `Selected: ${contact.name}`, 'success');
  };

  const setupDataChannel = useCallback((channel: RTCDataChannel) => {
    channel.onopen = () => {
      log('system', '✅ Data channel OPEN', 'success');
      setSession(s => ({ ...s, dataChannel: channel }));
    };
    channel.onclose = () => {
      log('system', 'Data channel closed', 'warning');
      setSession(s => ({ ...s, dataChannel: null }));
    };
    channel.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'message') {
            const newMsg = { ...msg, direction: 'received', time: new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })};
            setChatLog(prev => [...prev, newMsg]);
            log('system', `Message received from ${session.selectedContact?.name || 'peer'}`, 'webrtc');
        } else if (msg.type === 'call-request') {
            setCallState({ show: true, callerName: session.selectedContact?.name || 'Incoming Call', status: 'Ringing...', type: 'incoming' });
        } else if (msg.type === 'call-accept') {
            setCallState(cs => ({ ...cs, status: 'Connected' }));
            setTimeout(() => setCallState(cs => ({ ...cs, show: false })), 2000);
        } else if (msg.type === 'call-reject' || msg.type === 'call-end') {
            endCall();
        }
      } catch (e) {}
    };
    setSession(s => ({ ...s, dataChannel: channel }));
  }, [log, session.selectedContact?.name]);

  const createWebRTCOffer = useCallback(() => {
    if (!session.selectedContact) return toast({ title: 'Select a contact first' });
    log('system', 'Creating WebRTC offer...', 'webrtc');
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    const dc = pc.createDataChannel('augvt-neural');
    setupDataChannel(dc);
    pc.onicecandidate = e => {
      if (e.candidate === null) {
        setSignalingData(JSON.stringify(pc.localDescription, null, 2));
        log('system', 'Offer ready - copy and send to peer', 'webrtc');
      }
    };
    pc.createOffer().then(offer => pc.setLocalDescription(offer));
    setSession(s => ({...s, peerConnection: pc }));
  }, [log, session.selectedContact, setupDataChannel, toast]);
  
  const createWebRTCAnswer = useCallback(() => {
    const offerText = prompt('Paste the offer from peer:');
    if (!offerText) return;
    try {
      const offer = JSON.parse(offerText);
      log('system', 'Creating WebRTC answer...', 'webrtc');
      const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
      pc.ondatachannel = e => setupDataChannel(e.channel);
      pc.onicecandidate = e => {
        if (e.candidate === null) {
          setSignalingData(JSON.stringify(pc.localDescription, null, 2));
          log('system', 'Answer ready - send back to peer', 'webrtc');
        }
      };
      pc.setRemoteDescription(new RTCSessionDescription(offer))
        .then(() => pc.createAnswer())
        .then(answer => pc.setLocalDescription(answer));
      setSession(s => ({...s, peerConnection: pc}));
    } catch (e) { log('system', 'Invalid offer format', 'error'); }
  }, [log, setupDataChannel]);

  const pasteAndConnect = useCallback(() => {
    if (!session.peerConnection) return toast({ title: 'Create an offer first' });
    const signalText = prompt('Paste the Answer from peer:');
    if (!signalText) return;
    try {
      const signal = JSON.parse(signalText);
      session.peerConnection.setRemoteDescription(new RTCSessionDescription(signal));
      log('system', 'Connecting with peer signal...', 'webrtc');
    } catch (e) { log('system', 'Invalid signal format', 'error'); }
  }, [log, session.peerConnection, toast]);

  const sendMessage = useCallback((text?: string) => {
    const messageText = text || messageInput;
    if (!messageText || !session.dataChannel || session.dataChannel.readyState !== 'open') return;
    const message = { type: 'message', text: messageText, timestamp: Date.now() };
    session.dataChannel.send(JSON.stringify(message));
    const newMsg = { ...message, direction: 'sent' as const, time: new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })};
    setChatLog(prev => [...prev, newMsg]);
    setMessageInput('');
  }, [messageInput, session.dataChannel]);

  const initiateCall = useCallback((contact: Contact) => {
    if (!session.dataChannel || session.dataChannel.readyState !== 'open') return toast({title: 'Establish WebRTC connection first'});
    log('system', `Initiating call to ${contact.name}...`, 'webrtc');
    session.dataChannel.send(JSON.stringify({ type: 'call-request', caller: 'Me' }));
    setSession(s => ({...s, inCall: true }));
    setCallState({ show: true, callerName: contact.name, status: 'Calling...', type: 'outgoing' });
  }, [log, session.dataChannel, toast]);
  
  const endCall = useCallback(() => {
    if (session.inCall && session.dataChannel?.readyState === 'open') {
      session.dataChannel.send(JSON.stringify({ type: 'call-end' }));
    }
    setSession(s => ({...s, inCall: false}));
    setCallState({ show: false, callerName: '', status: '', type: null });
    log('system', 'Call ended', 'info');
  }, [log, session.dataChannel, session.inCall]);
  
  const acceptCall = () => {
    if(!session.dataChannel) return;
    session.dataChannel.send(JSON.stringify({ type: 'call-accept' }));
    setSession(s => ({ ...s, inCall: true }));
    setCallState(cs => ({ ...cs, status: 'Connected' }));
    setTimeout(() => setCallState(cs => ({ ...cs, show: false })), 2000);
  };
  
  const rejectCall = () => {
    if(!session.dataChannel) return;
    session.dataChannel.send(JSON.stringify({ type: 'call-reject' }));
    setCallState({ show: false, callerName: '', status: '', type: null });
  };
  
  const simulateIncomingCall = () => {
    if (!session.selectedContact) return toast({ title: 'Select a contact to simulate call from.'});
    setCallState({ show: true, callerName: session.selectedContact.name, status: 'Incoming Call', type: 'incoming' });
  };

  const triggerEmergency = () => {
    log('system', '🚨 EMERGENCY PROTOCOL ACTIVATED', 'error');
    if (session.dataChannel?.readyState === 'open') {
        sendMessage('🚨 EMERGENCY ALERT - Assistance needed');
    }
  };

  const clearLogs = () => {
    setAanicLog(''); setCnbLog(''); setSystemLog(''); setPrototypeLog('');
  };

  const value = {
    session, setSession, thoughtInput, setThoughtInput, newContactName, setNewContactName,
    messageInput, setMessageInput, txPower, setTxPower, neuralFreq, setNeuralFreq,
    neuralMeterValue, setNeuralMeterValue, signalingData, apps, aanicLog, cnbLog,
    systemLog, prototypeLog, chatLog, waveCanvasRef, codec: codecRef.current, callState,
    handleDecode, handleCnb, handleNeuralAction, addContact, deleteContact, selectContact,
    createWebRTCOffer, createWebRTCAnswer, pasteAndConnect, sendMessage, copySignalingData: () => navigator.clipboard.writeText(signalingData),
    initiateCall, endCall, acceptCall, rejectCall, simulateIncomingCall, runApp,
    toggleStreaming: () => setSession(s => ({ ...s, streaming: !s.streaming})),
    playLastAudio: () => playGeneratedVoice(thoughtInput || 'Neural interface active'),
    triggerEmergency, clearLogs,
  };

  return <NeuralWebContext.Provider value={value}>{children}</NeuralWebContext.Provider>;
}

export function useNeuralWeb() {
  const context = useContext(NeuralWebContext);
  if (!context) {
    throw new Error('useNeuralWeb must be used within a NeuralWebProvider');
  }
  return context;
}
