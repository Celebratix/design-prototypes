import React, { useEffect, useRef, useState } from 'react';
import { ScanShaderControlsEditor } from './ScanShaderControlsEditor';
import type { ScanRippleOptions } from './scanRippleOptions';
import { decodeShaderSettings } from './savedShaderSettings';
import { readShaderSettings, writeShaderSettings } from './shaderSettingsStorage';

type Props = { top: number; value: ScanRippleOptions; onChange: (value: ScanRippleOptions) => void };
export function ScanShaderControls(props: Props) {
  const [saved, setSaved] = useState(false);
  const restored = useRef(false);
  const payload = JSON.stringify(props.value), onChange = props.onChange;
  useEffect(() => {
    let cancelled = false;
    async function save() {
      try {
        let previous: ScanRippleOptions | null = null;
        if (!restored.current) { restored.current = true; previous = readShaderSettings(); }
        await writeShaderSettings(previous ?? decodeShaderSettings(payload));
        if (!cancelled) { if (previous) onChange(previous); setSaved(true); }
      } catch { if (!cancelled) setSaved(false); }
    }
    void save();
    return () => { cancelled = true; };
  }, [payload, onChange]);
  return saved ? null : <ScanShaderControlsEditor {...props} />;
}
