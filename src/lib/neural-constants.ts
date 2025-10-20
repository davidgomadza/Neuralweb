export const XCOVER_KEY_CODES: { [key: number]: { code: string; action: string } } = {
  1: { code: '02898678', action: 'Play EM Wave Cleaner' },
  3: { code: '0898286', action: 'Power On Device' },
  6: { code: '0868283', action: 'Enter PIN 2077' },
  7: { code: '0828728', action: 'Open Phone Dial' },
  9: { code: '08286386', action: 'Dial & Call' },
  13: { code: '08284813', action: 'Press Return' },
  14: { code: '08284814', action: 'Open Messages' },
  15: { code: '08284815', action: 'Compose Message' },
  21: { code: '08284821', action: 'Type Message' },
  22: { code: '08284822', action: 'Send Message' },
  23: { code: '08284823', action: 'Open Camera' },
  26: { code: '08284826', action: 'Take Selfie' },
  30: { code: '08284827', action: 'Open Calculator' },
  34: { code: '08284829', action: 'Open Music' },
  35: { code: '08284830', action: 'Play Track' },
  36: { code: '08284831', action: 'Stop Track' },
  39: { code: '08284834', action: 'Voice Recorder' },
  47: { code: '08284842', action: 'Power Off' },
};

export const APP_CODES: { [key: number]: string } = {
  7: 'Phone Dialer',
  14: 'Messages',
  23: 'Camera',
  30: 'Calculator',
  34: 'Music Player',
  39: 'Voice Recorder',
  50: 'WebRTC Call',
  51: 'WebRTC Chat',
};

export const IMPULSE_MAP: { [key: number]: number } = {
  7: 62,
  14: 74,
  23: 76,
  30: 68,
  34: 71,
  39: 73,
  50: 80,
  51: 82,
};
