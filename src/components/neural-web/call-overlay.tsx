'use client';
import { useNeuralWeb } from '@/hooks/use-neural-web-state';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Phone, PhoneOff, Check, X } from 'lucide-react';

export default function CallOverlay() {
  const { callState, acceptCall, rejectCall, endCall } = useNeuralWeb();

  return (
    <div
      className={cn(
        'fixed inset-0 bg-black/95 z-50 flex items-center justify-center transition-opacity duration-300',
        callState.show ? 'opacity-100' : 'opacity-0 pointer-events-none'
      )}
    >
      <div className="bg-gradient-to-br from-card to-background p-10 rounded-2xl text-center border-2 border-primary/30 max-w-sm w-full shadow-2xl shadow-primary/10">
        <div className="text-3xl font-bold mb-4">{callState.callerName}</div>
        <div className="text-lg text-muted-foreground mb-8">{callState.status}</div>
        <div className="flex gap-4 justify-center">
          {callState.type === 'incoming' ? (
            <>
              <Button size="lg" className="bg-success/20 text-success-foreground border border-success hover:bg-success/30" onClick={acceptCall}>
                <Check className="mr-2" /> Accept
              </Button>
              <Button size="lg" variant="destructive" onClick={rejectCall}>
                <X className="mr-2" /> Reject
              </Button>
            </>
          ) : (
            <Button size="lg" variant="destructive" onClick={endCall}>
              <PhoneOff className="mr-2" /> End Call
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
