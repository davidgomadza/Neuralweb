'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { BarChartBig, Waves, AudioLines, AlertTriangle, Trash2, Smartphone } from 'lucide-react';
import { useNeuralWeb } from '@/hooks/use-neural-web-state';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

export default function NeuralVisualizer() {
  const { 
    waveCanvasRef, 
    session, 
    apps, 
    runApp,
    systemLog,
    toggleStreaming, 
    playLastAudio, 
    triggerEmergency, 
    clearLogs
  } = useNeuralWeb();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <BarChartBig /> Neural Visualizer
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <canvas ref={waveCanvasRef} className="w-full h-36 bg-gradient-to-b from-[#041021] to-[#071424] rounded-lg border border-white/5"></canvas>
        
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-black/25 p-2 rounded-md">
            <div className="text-lg font-bold text-primary">{session.lastImpulse || '--'}</div>
            <div className="text-xs text-muted-foreground">Impulse</div>
          </div>
          <div className="bg-black/25 p-2 rounded-md">
            <div className="text-lg font-bold text-primary">{session.lastActionPotential ? `${session.lastActionPotential}mV` : '--'}</div>
            <div className="text-xs text-muted-foreground">Action (mV)</div>
          </div>
          <div className="bg-black/25 p-2 rounded-md">
            <div className="text-lg font-bold text-primary">{session.neuralSyncLevel.toFixed(0)}%</div>
            <div className="text-xs text-muted-foreground">Sync</div>
          </div>
        </div>

        <Separator className="my-4 bg-white/10" />

        <h3 className="text-lg font-semibold flex items-center gap-2 text-accent"><Smartphone /> Neural App Matches</h3>
        <ScrollArea className="h-44 apps-list">
          <div className="space-y-1.5 pr-2">
            {apps.length > 0 ? apps.map(match => {
              const confidenceColor = match.confidence > 80 ? 'text-success' : match.confidence > 50 ? 'text-yellow-500' : 'text-destructive';
              return (
                <div key={match.code} className="flex justify-between items-center p-2.5 bg-white/5 rounded-lg border border-white/5 hover:bg-primary/10 hover:border-primary/20 transition-colors">
                  <div>
                    <strong className="text-sm">{match.name}</strong>
                    <div className="text-xs text-muted-foreground">
                      Impulse {match.impulse} &bull; &Delta;{match.diff.toFixed(1)} &bull;{' '}
                      <span className={cn(confidenceColor)}>{match.confidence.toFixed(0)}%</span>
                    </div>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => runApp(match.code, match.name)}>Run</Button>
                </div>
              );
            }) : (
              <div className="pt-10 text-center text-muted-foreground">Process thought to see matches...</div>
            )}
          </div>
        </ScrollArea>
        
        <Separator className="my-4 bg-white/10" />

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={toggleStreaming}><Waves /> Stream</Button>
          <Button variant="outline" onClick={playLastAudio}><AudioLines /> Voice</Button>
          <Button variant="destructive" onClick={triggerEmergency}><AlertTriangle /> Emergency</Button>
          <Button variant="ghost" onClick={clearLogs}><Trash2 /> Clear</Button>
        </div>
        
        <div>
          <Label>System Event Log</Label>
          <div className="log-panel" dangerouslySetInnerHTML={{ __html: systemLog }} />
        </div>
      </CardContent>
    </Card>
  );
}
