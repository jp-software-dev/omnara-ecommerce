export type MockProduct = {
    id: string;
    name: string;
    seller: string;
    condition: string;
    rating: number;
    reviews: number;
    priceMxn: number;
    badge?: "Más vendido" | "Segunda mano";
  };
  
  export type MockStore = {
    id: string;
    initials: string;
    name: string;
    type: string;
    rating: number;
    reviews: number;
    city: string;
    description: string;
  };
  
  export const mockCategories = [
    { name: "Hogar y decoración", icon: "sofa", count: "2.480 productos", href: "/categoria/hogar" },
    { name: "Electrónica", icon: "headphones", count: "1.860 productos", href: "/categoria/electronica" },
    { name: "Ropa", icon: "shirt", count: "3.210 productos", href: "/categoria/ropa" },
    { name: "Calzado", icon: "footprints", count: "940 productos", href: "/categoria/calzado" },
    { name: "Accesorios", icon: "backpack", count: "1.120 productos", href: "/categoria/accesorios" },
    { name: "Deporte y aire libre", icon: "bike", count: "780 productos", href: "/buscar" },
  ] as const;
  
  export const mockDeals: MockProduct[] = [
    { id: "d1", name: "Lámpara de mesa Luma", seller: "Casa Norte", condition: "Nuevo · Arena", rating: 4.8, reviews: 64, priceMxn: 1799, badge: "Más vendido" },
    { id: "d2", name: "Audífonos Sound Air", seller: "Lucas Martín", condition: "Usado · Negro · Muy buen estado", rating: 4.6, reviews: 18, priceMxn: 1299, badge: "Segunda mano" },
    { id: "d3", name: "Jarrón cerámico Terra", seller: "Casa Norte", condition: "Nuevo · Terracota", rating: 4.7, reviews: 38, priceMxn: 649 },
    { id: "d4", name: "Altavoz portátil Go", seller: "Omnara · Tienda oficial", condition: "Nuevo · Azul", rating: 4.5, reviews: 56, priceMxn: 799 },
  ];
  
  export const mockNew: MockProduct[] = [
    { id: "n1", name: "Manta de algodón Nube", seller: "Casa Norte", condition: "Nuevo · Crudo", rating: 4.9, reviews: 21, priceMxn: 899 },
    { id: "n2", name: "Silla de roble Arco", seller: "Casa Norte", condition: "Nuevo · Roble natural", rating: 4.8, reviews: 42, priceMxn: 2599 },
    { id: "n3", name: "Reloj de pared Línea", seller: "Casa Norte", condition: "Nuevo · Marfil", rating: 4.6, reviews: 16, priceMxn: 999 },
    { id: "n4", name: "Aplique de pared Aura", seller: "Casa Norte", condition: "Nuevo · Arena", rating: 4.7, reviews: 29, priceMxn: 1199 },
  ];
  
  export const mockStores: MockStore[] = [
    {
      id: "s1",
      initials: "CN",
      name: "Casa Norte",
      type: "Profesional · Datos verificados",
      rating: 4.9,
      reviews: 248,
      city: "Ciudad de México",
      description: "Objetos de hogar con materiales honestos y líneas atemporales.",
    },
    {
      id: "s2",
      initials: "LM",
      name: "Lucas Martín",
      type: "Particular · Identidad verificada",
      rating: 4.8,
      reviews: 32,
      city: "Guadalajara",
      description: "Tecnología que merece una segunda vida. 18 ventas completadas.",
    },
    {
      id: "s3",
      initials: "O",
      name: "Omnara · Tienda oficial",
      type: "Tienda oficial · Empresa operadora",
      rating: 4.7,
      reviews: 312,
      city: "Monterrey",
      description: "Nuestra selección de accesorios. La operadora vende como una tienda más.",
    },
  ];