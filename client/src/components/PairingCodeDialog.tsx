import { useState } from "react";
import { useGetPairingCode } from "@/hooks/use-bots";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Copy, QrCode, Smartphone, Loader2, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PairingCodeDialogProps {
  botId: number | null;
  botName: string;
  onClose: () => void;
}

export function PairingCodeDialog({ botId, botName, onClose }: PairingCodeDialogProps) {
  const [code, setCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const { mutate: getCode, isPending, error } = useGetPairingCode();
  const { toast } = useToast();

  // Reset state when opening for a new bot
  const isOpen = botId !== null;

  // Fetch code when dialog opens if we haven't already
  if (isOpen && !code && !isPending && !error) {
    getCode(botId, {
      onSuccess: (data) => setCode(data.code),
    });
  }

  const handleCopy = () => {
    if (code) {
      navigator.clipboard.writeText(code);
      setCopied(true);
      toast({ title: "Copied to clipboard" });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleClose = () => {
    setCode(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <DialogTitle className="font-display text-xl">Pair {botName}</DialogTitle>
              <DialogDescription>Link this bot to WhatsApp</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {isPending ? (
          <div className="py-12 flex flex-col items-center justify-center text-muted-foreground animate-in fade-in">
            <Loader2 className="w-8 h-8 animate-spin mb-3 text-primary" />
            <p>Generating pairing code...</p>
          </div>
        ) : error ? (
          <div className="py-8 text-center">
            <p className="text-destructive font-medium mb-4">Failed to generate code</p>
            <Button variant="outline" onClick={() => botId && getCode(botId, { onSuccess: (data) => setCode(data.code) })}>
              Try Again
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-muted/50 p-6 rounded-xl border border-border/50 text-center relative group">
              <p className="text-sm font-medium text-muted-foreground mb-2 tracking-wide uppercase">Pairing Code</p>
              <div className="text-4xl font-mono font-bold tracking-wider text-foreground select-all">
                {code ? (
                  <span className="flex items-center justify-center gap-2">
                    {code.split('').map((char, i) => (
                      <span key={i} className="inline-block">{char}</span>
                    ))}
                  </span>
                ) : "--- ---"}
              </div>
              
              <Button
                size="icon"
                variant="ghost"
                className="absolute top-2 right-2 text-muted-foreground hover:text-primary transition-colors"
                onClick={handleCopy}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>

            <div className="space-y-3 bg-blue-50/50 dark:bg-blue-900/10 p-4 rounded-xl border border-blue-100 dark:border-blue-900/30">
              <h4 className="font-semibold text-blue-900 dark:text-blue-100 flex items-center gap-2 text-sm">
                <Smartphone className="w-4 h-4" />
                Instructions
              </h4>
              <ol className="text-sm text-blue-800 dark:text-blue-200 space-y-2 pl-4 list-decimal marker:text-blue-500">
                <li>Open WhatsApp on your phone</li>
                <li>Go to <strong>Settings</strong> {'>'} <strong>Linked Devices</strong></li>
                <li>Tap <strong>Link a Device</strong></li>
                <li>Select <strong>Link with phone number instead</strong></li>
                <li>Enter the code shown above</li>
              </ol>
            </div>

            <Button className="w-full bg-primary hover:bg-primary/90 rounded-xl" onClick={handleClose}>
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
