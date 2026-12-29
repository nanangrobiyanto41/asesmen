/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import { publicFirebaseConfig, testConnection } from './firebase';

export default function App() {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    void testConnection();

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data && event.data.type === 'SAS_REQUEST_FIREBASE_CONFIG') {
        iframeRef.current?.contentWindow?.postMessage(
          { type: 'SAS_FIREBASE_CONFIG', config: publicFirebaseConfig },
          window.location.origin
        );
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const handleLoad = () => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: 'SAS_FIREBASE_CONFIG', config: publicFirebaseConfig },
      window.location.origin
    );
  };

  return (
    <iframe
      ref={iframeRef}
      onLoad={handleLoad}
      src="./assets/aistudio/SAS-SDN011-TKA-Standalone__1__59c84682.html"
      title="Portal Resmi Asesmen SDN 011 Sangatta Selatan"
      className="fixed inset-0 h-screen w-screen border-0 block"
      allow="fullscreen"
    />
  );
}
