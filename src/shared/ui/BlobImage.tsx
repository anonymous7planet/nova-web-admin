/**
 * 받아 둔 이미지 파일(Blob)을 보여 준다. 로그인 토큰을 보내야 열리는 사진처럼 `<img src>` 로 바로
 * 부를 수 없는 이미지에 쓴다.
 *
 * @example <BlobImage blob={data} alt="프로필 사진 1" className="h-full w-full object-cover" />
 */
import { useEffect, useRef } from 'react';

export interface BlobImageProps {
  blob: Blob;
  alt: string;
  className?: string;
}

export function BlobImage({ blob, alt, className }: BlobImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);

  // 만들고 지우는 일을 한 effect 에서 해서 지운 주소를 쓰지 않게 한다
  useEffect(() => {
    const objectUrl = URL.createObjectURL(blob);
    if (imgRef.current) imgRef.current.src = objectUrl;
    return () => URL.revokeObjectURL(objectUrl);
  }, [blob]);

  return <img ref={imgRef} alt={alt} className={className} />;
}
