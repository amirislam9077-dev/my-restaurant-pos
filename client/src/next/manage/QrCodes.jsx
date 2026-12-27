import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { PrinterIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { api } from '../../api';
import { PageHeading } from '../pos/parts.jsx';

// Table QR codes in the new design: Kasirku cards, one per table; Print gives only the cards
// (frame and the controls are .no-print). Same links as pages/admin/QrCodes.jsx.
export default function QrCodes() {
  const { tables } = useOutletContext();
  const [base, setBase] = useState(window.location.origin);

  // Use the PC's LAN IP so phones on the same WiFi can open the link
  useEffect(() => {
    if (!['localhost', '127.0.0.1'].includes(window.location.hostname)) return;
    api.serverInfo().then(({ ips }) => {
      if (ips?.length) setBase(`${window.location.protocol}//${ips[0]}:${window.location.port}`);
    }).catch(() => {});
  }, []);

  return (
    <>
      <div className="no-print flex flex-col gap-4">
        <PageHeading title="Table QR codes" sub="Customer QR scan karega to seedha us table ka menu khulega. Phone aur PC same WiFi par hon.">
          <Button onClick={() => window.print()}><PrinterIcon />Print all</Button>
        </PageHeading>
        <div className="grid max-w-xl gap-2">
          <Label htmlFor="qr-base">Website address</Label>
          <Input id="qr-base" value={base} onChange={(e) => setBase(e.target.value)} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 print:grid-cols-3 print:gap-3">
        {tables.map((t) => (
          <Card key={t.id} className="items-center gap-3 py-5 text-center print:break-inside-avoid print:shadow-none">
            <CardHeader className="w-full px-4">
              <CardTitle className="text-xl">{t.name}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-3 px-4">
              <div className="rounded-lg bg-white p-3">
                <QRCodeSVG value={`${base}/table/${t.id}`} size={170} />
              </div>
              <p className="font-medium">Scan karke order karein</p>
              <small className="break-all text-xs text-muted-foreground">{base}/table/{t.id}</small>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
