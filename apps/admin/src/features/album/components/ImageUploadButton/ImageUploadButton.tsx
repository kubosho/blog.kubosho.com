'use client';

import { FileUpload } from '@ark-ui/react/file-upload';
import Image from 'next/image';

// アップロードの起点となるトリガーボタン。FileUpload の Root コンテキスト配下で使う。
export function ImageUploadButton(): React.JSX.Element {
  return (
    <FileUpload.Trigger className="inline-flex items-center justify-center gap-(--space-text-2) px-(--space-component-2) py-(--space-component-1) rounded-(--border-radius) bg-(--color-primary-main) text-(--color-monotone-50)">
      <Image src="/images/icons/plus.svg" alt="" width={12} height={12} />
      Add file(s)
    </FileUpload.Trigger>
  );
}
