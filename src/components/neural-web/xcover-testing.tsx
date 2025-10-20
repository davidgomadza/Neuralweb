'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { FlaskConical, Power, LogIn, Phone, MessageSquare, Camera, Music, Play, Stop, Calculator, Mic, Undo2, PowerOff, Waves } from 'lucide-react';
import { useNeuralWeb } from '@/hooks/use-neural-web-state';
import { XCOVER_KEY_CODES } from '@/lib/neural-constants';

const XcoverButton = ({ id, label, onClick }: { id: number, label: string, onClick: (id: number) => void }) => (
  <Button variant="outline" className="text-xs h-8 justify-start p-2" onClick={() => onClick(id)}>
    {label}
  </Button>
);

const buttonMapping: { [key: string]: { id: number; label: string; icon: React.ReactNode }[] } = {
  System: [
    { id: 3, label: "Power On", icon: <Power className="size-4 mr-2"/> },
    { id: 6, label: "Enter PIN", icon: <LogIn className="size-4 mr-2"/> },
  ],
  Phone: [
    { id: 7, label: "Dial", icon: <Phone className="size-4 mr-2"/> },
    { id: 9, label: "Call", icon: <Phone className="size-4 mr-2"/> },
  ],
  Messages: [
    { id: 14, label: "Open", icon: <MessageSquare className="size-4 mr-2"/> },
    { id: 15, label: "Compose", icon: <MessageSquare className="size-4 mr-2"/> },
    { id: 21, label: "Type", icon: <MessageSquare className="size-4 mr-2"/> },
    { id: 22, label: "Send", icon: <MessageSquare className="size-4 mr-2"/> },
  ],
  Camera: [
    { id: 23, label: "Open", icon: <Camera className="size-4 mr-2"/> },
    { id: 26, label: "Selfie", icon: <Camera className="size-4 mr-2"/> },
  ],
  Media: [
    { id: 34, label: "Music", icon: <Music className="size-4 mr-2"/> },
    { id: 35, label: "Play", icon: <Play className="size-4 mr-2"/> },
    { id: 36, label: "Stop", icon: <Stop className="size-4 mr-2"/> },
    { id: 1, label: "EM Clean", icon: <Waves className="size-4 mr-2"/> },
  ],
  Utility: [
    { id: 30, label: "Calc", icon: <Calculator className="size-4 mr-2"/> },
    { id: 39, label: "Voice Rec", icon: <Mic className="size-4 mr-2"/> },
  ],
  Nav: [
    { id: 13, label: "Return", icon: <Undo2 className="size-4 mr-2"/> },
    { id: 47, label: "Power Off", icon: <PowerOff className="size-4 mr-2"/> },
  ],
};


export default function XcoverTesting() {
  const { runPrototypeTest, prototypeLog } = useNeuralWeb();

  const handleTestClick = (id: number) => {
    const { code, action } = XCOVER_KEY_CODES[id];
    runPrototypeTest(id, code, action);
  };

  return (
    <Card>
      <CardHeader>
        <div className="bg-gradient-to-br from-destructive/20 to-yellow-500/10 p-3 rounded-lg border border-destructive/30">
          <h2 className="text-lg font-semibold flex items-center gap-2 text-red-300">
            <FlaskConical /> Xcover4 Direct
          </h2>
          <p className="text-sm text-muted-foreground">Neural Key Code Testing</p>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {Object.entries(buttonMapping).map(([category, buttons]) => (
          <div key={category}>
            <Label>{buttons[0].icon} {category}</Label>
            <div className="grid grid-cols-2 gap-1.5 mt-1">
              {buttons.map(({id, label}) => (
                <Button key={id} variant="outline" size="sm" className="h-auto py-1.5" onClick={() => handleTestClick(id)}>
                  {label}
                </Button>
              ))}
            </div>
          </div>
        ))}
        
        <Separator className="my-4 bg-white/10" />

        <div>
          <Label>🧪 Test Log</Label>
          <div className="log-panel-sm" dangerouslySetInnerHTML={{ __html: prototypeLog }} />
        </div>
      </CardContent>
    </Card>
  );
}
