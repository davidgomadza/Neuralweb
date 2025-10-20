'use client';

import { useNeuralWeb } from '@/hooks/use-neural-web-state';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function Header() {
  const { session } = useNeuralWeb();

  const getStatusClass = () => {
    if (session.inCall) return 'bg-yellow-500 shadow-yellow-500/50';
    if (session.dataChannel?.readyState === 'open') return 'bg-webrtc shadow-webrtc/50';
    if (session.attachedDA) return 'bg-success shadow-success/50';
    return 'bg-muted';
  };

  return (
    <header className="flex flex-wrap items-center gap-4">
      <div className="flex-shrink-0 size-14 rounded-xl bg-gradient-to-br from-[#06263a] via-accent to-webrtc flex items-center justify-center font-bold text-lg text-white">
        AUG
      </div>
      <div className="flex-1">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-primary via-accent to-webrtc bg-clip-text text-transparent">
          AugVT Neural Interface
        </h1>
        <p className="text-muted-foreground text-sm leading-snug max-w-lg mt-1">
          Brain-Controlled WebRTC Mobile System &middot; Think-to-Call &middot; Neural Messaging &middot; Xcover4 Integration
        </p>
      </div>
      <div className="text-right">
        <Badge variant="outline" className="text-base px-4 py-2 border-primary/30 bg-primary/5">
          <span className={cn('size-2.5 rounded-full mr-2 animate-pulse', getStatusClass())} />
          NEURAL + WebRTC
        </Badge>
        <div className="text-xs text-muted-foreground mt-1.5">David Gomadza &bull; V3.0</div>
      </div>
    </header>
  );
}
