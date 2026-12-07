import { useEffect, useState } from 'react';

import { type FileUploadState } from '../../hooks/use-image-uploader';
import { UploadStatusBadge } from '../UploadStatusBadge';

type Props = {
  fileStates: FileUploadState[];
  onRetry: (id: string, file: File) => void;
};

function Thumbnail({ file }: { file: File }): React.JSX.Element {
  // object URL は effect 内で生成し、その cleanup でのみ revoke する。
  // StrictMode の effect 二重実行でも、最後に生成した URL が state に残り img が参照できる。
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return <img src={url ?? undefined} alt="" className="h-10 w-10 shrink-0 rounded-(--border-radius) object-cover" />;
}

export function UploadStatusList({ fileStates, onRetry }: Props): React.JSX.Element {
  return (
    <ul className="flex flex-col gap-(--space-component-1)">
      {fileStates.map((state) => (
        <li
          key={state.id}
          className="flex items-center gap-(--space-component-1) p-(--space-component-1) rounded-(--border-radius) border border-(--color-neutral-border)"
        >
          <Thumbnail file={state.file} />
          <span className="flex-1 truncate text-sm">{state.file.name}</span>
          <UploadStatusBadge status={state.status} />
          {state.status === 'error' && (
            <button
              type="button"
              onClick={() => onRetry(state.id, state.file)}
              className="shrink-0 px-(--space-component-1) py-(--space-text-1) text-sm rounded-(--border-radius) bg-(--color-primary-main) text-(--color-monotone-50)"
            >
              再試行
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
