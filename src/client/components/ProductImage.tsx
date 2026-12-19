'use client';

import { useEffect, useRef, useState } from 'react';
import {
  detectProductGroup,
  getGroupFallbackSrc,
  resolveProductImage,
} from '@/shared/product-media';

interface ProductImageProps {
  name: string;
  imageUrl?: string | null;
  category?: string | null;
  className?: string;
}

export function ProductImage({
  name,
  imageUrl,
  category,
  className = 'h-44 w-full object-contain p-3 transition-transform duration-300 group-hover:scale-105',
}: ProductImageProps) {
  const initialSrc = resolveProductImage(name, imageUrl, category);
  const fallbackSrc = getGroupFallbackSrc(detectProductGroup(name, category));
  const [src, setSrc] = useState(initialSrc);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setSrc(initialSrc);
  }, [initialSrc]);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0 && src !== fallbackSrc) {
      setSrc(fallbackSrc);
    }
  }, [src, fallbackSrc]);

  return (
    <img
      ref={imgRef}
      src={src}
      alt={name}
      loading="lazy"
      className={className}
      onError={() => {
        if (src !== fallbackSrc) setSrc(fallbackSrc);
      }}
    />
  );
}
