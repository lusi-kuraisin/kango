import { useEffect, useRef, useState } from 'react';

/**
 * Gambar yang aman: kalau berkas tidak ada / gagal dimuat, gambar disembunyikan
 * (tidak menampilkan ikon rusak + teks alt). Juga menangkap error yang terjadi
 * sebelum React sempat menempelkan handler (misalnya saat SSR).
 *
 * Ukuran tetap diatur oleh pemanggil lewat className. Untuk bingkai berukuran
 * tetap, taruh gambar di dalam wadah `relative overflow-hidden` dan beri
 * className="absolute inset-0 size-full object-cover" supaya foto berukuran
 * apa pun dipotong mengikuti bingkai.
 */
export default function SafeImage({
    src,
    alt = '',
    className,
}: {
    src: string | null | undefined;
    alt?: string;
    className?: string;
}) {
    const [failed, setFailed] = useState(false);
    const ref = useRef<HTMLImageElement>(null);

    useEffect(() => {
        const el = ref.current;
        setFailed(Boolean(el && el.complete && el.naturalWidth === 0));
    }, [src]);

    if (!src || failed) return null;

    return (
        <img
            ref={ref}
            src={src}
            alt={alt}
            loading="lazy"
            className={className}
            onError={() => setFailed(true)}
        />
    );
}
