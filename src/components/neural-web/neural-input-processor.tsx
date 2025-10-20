'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { BrainCircuit, Play, Zap, Link, Unlink, Settings, Power } from 'lucide-react';
import { useNeuralWeb } from '@/hooks/use-neural-web-state';
import { ScrollArea } from '../ui/scroll-area';

export default function NeuralInputProcessor() {
  const {
    thoughtInput,
    setThoughtInput,
    handleDecode,
    handleCnb,
    handleNeuralAction,
    aanicLog,
    cnbLog,
    codec,
    neuralMeterValue,
    txPower,
    setTxPower,
    neuralFreq,
    setNeuralFreq,
  } = useNeuralWeb();
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <BrainCircuit /> Neural Input Processor
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="thoughtInput">Brain Thought Command</Label>
          <Textarea
            id="thoughtInput"
            rows={3}
            placeholder="Think: 'call dominika', 'send message hello'..."
            value={thoughtInput}
            onChange={(e) => setThoughtInput(e.target.value)}
            className="bg-white/5"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={handleDecode}><Play /> AANIC</Button>
          <Button variant="outline" className="border-yellow-500/50 text-yellow-500 hover:bg-yellow-500/10 hover:text-yellow-400" onClick={handleCnb}><Play /> CNB</Button>
          <Button variant="outline" className="border-webrtc/50 text-webrtc hover:bg-webrtc/10 hover:text-blue-400" onClick={handleNeuralAction}><Zap /> Execute</Button>
        </div>
        
        <Separator className="my-4 bg-white/10" />

        <h3 className="text-lg font-semibold flex items-center gap-2 text-accent"><Power /> Digital Analogue Codec</h3>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="border-success/50 text-success hover:bg-success/10" onClick={codec.attach}><Link /> Attach</Button>
          <Button variant="destructive" onClick={codec.detach}><Unlink /> Detach</Button>
          <Button variant="outline" className="border-yellow-500/50 text-yellow-500 hover:bg-yellow-500/10 hover:text-yellow-400" onClick={codec.calibrate}><Settings /> Calibrate</Button>
        </div>

        <div>
          <Label htmlFor="neuralFreq">Neural Frequency</Label>
          <Select value={neuralFreq} onValueChange={setNeuralFreq}>
            <SelectTrigger id="neuralFreq" className="bg-white/5">
              <SelectValue placeholder="Select frequency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="8">Delta (8 Hz)</SelectItem>
              <SelectItem value="12">Theta (12 Hz)</SelectItem>
              <SelectItem value="20">Alpha (20 Hz)</SelectItem>
              <SelectItem value="40">Gamma (40 Hz)</SelectItem>
              <SelectItem value="50">Gamma+ (50 Hz)</SelectItem>
              <SelectItem value="60">Hyper-Gamma (60 Hz)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="bg-accent/5 p-3 rounded-lg border border-accent/20 space-y-2">
          <Label>Codec Status</Label>
          <div id="codecStatus" className="text-sm text-accent font-medium">{codec.status}</div>
          <Progress value={neuralMeterValue} className="h-2.5 bg-black/30" indicatorClassName="bg-gradient-to-r from-neural to-primary" />
        </div>
        
        <div>
          <Label htmlFor="txPower">TX Power (mW)</Label>
          <Input id="txPower" type="number" value={txPower} onChange={(e) => setTxPower(e.target.value)} min="1" max="20" className="bg-white/5" />
        </div>

        <Separator className="my-4 bg-white/10" />

        <div>
          <Label>AANIC Output</Label>
          <div className="log-panel" dangerouslySetInnerHTML={{ __html: aanicLog }} />
        </div>
        <div>
          <Label>CNB Output</Label>
          <div className="log-panel" dangerouslySetInnerHTML={{ __html: cnbLog }} />
        </div>

      </CardContent>
    </Card>
  );
}
