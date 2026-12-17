export interface BrowseCategory {
    id: string;
    name: string;
    description: string;
    image: string;
}
export const CATEGORIES: BrowseCategory[] = [
    {
        id: "makanan-berat",
        name: "Makanan Berat",
        description: "Temukan nasi, lauk, dan hidangan hangat dari dapur UMKM di sekitarmu.",
        image: "/categories/makanan-berat.avif",
    },
    {
        id: "jajanan",
        name: "Jajanan",
        description: "Cemilan klasik yang masih layak dinikmati sebelum stoknya habis.",
        image: "/categories/jajanan.avif",
    },
    {
        id: "japanese",
        name: "Japanese",
        description: "Sushi dan masakan Jepang pilihan dengan harga lebih bersahabat.",
        image: "/categories/japanese.avif",
    },
    {
        id: "roti-kue",
        name: "Roti & Kue",
        description: "Roti dan kue dari toko roti yang belum sempat terjual hari ini.",
        image: "/categories/roti-kue.avif",
    },
    {
        id: "makanan-cepat-saji",
        name: "Makanan Cepat Saji",
        description: "Sajian cepat siap diselamatkan sebelum akhirnya terbuang sia-sia.",
        image: "/categories/makanan-cepat-saji.avif",
    },
    {
        id: "dessert",
        name: "Dessert",
        description: "Manisan penutup yang masih layak dinikmati sebelum hari berakhir.",
        image: "/categories/dessert.avif",
    },
    {
        id: "buah-sayur",
        name: "Buah & Sayur",
        description: "Buah dan sayur segar surplus yang tetap berkualitas untuk dikonsumsi.",
        image: "/categories/buah-sayur.avif",
    },
    {
        id: "minuman",
        name: "Minuman",
        description: "Kopi, teh, dan minuman segar yang perlu dinikmati hari ini juga.",
        image: "/categories/minuman.avif",
    },
];
export function getCategoryBySlug(slug: string): BrowseCategory | undefined {
    return CATEGORIES.find((category) => category.id === slug);
}
