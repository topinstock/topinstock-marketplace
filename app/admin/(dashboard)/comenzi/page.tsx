import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { safeJsonParse } from '@/lib/utils';
import { SEOManager } from '@/lib/seo';
import { resolveProductSupplier } from '@/lib/supplier';
import OrdersManager from '@/components/admin/OrdersManager';
import { OrderModalData } from '@/components/admin/OrderDetailsModal';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
  const session = await getSession();
  const isAdmin = session?.role === 'ADMIN';
  const isVendor = session?.role === 'VENDOR';
  const vendorId = session?.vendorId;

  let orders: OrderModalData[] = [];

  try {
    const orderWhere: any = {};
    if (isVendor && vendorId) {
      orderWhere.orderItems = { some: { vendorId } };
    }

    const dbOrders = await prisma.order.findMany({
      where: orderWhere,
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        user: { select: { name: true, email: true, phone: true, address: true } },
        orderItems: {
          where: isVendor && vendorId ? { vendorId } : undefined,
          include: {
            product: { select: { id: true, title: true, images: true, slug: true, sku: true, attributes: true } },
            vendor: { select: { storeName: true } },
          },
        },
      },
    });

    orders = dbOrders.map((o) => {
      const address = safeJsonParse<any>(o.shippingAddress, {});
      const vendorItemsTotal = o.orderItems.reduce(
        (acc, item) => acc + Number(item.price) * item.quantity,
        0
      );

      const customerName = address?.fullName || o.user?.name || 'Client Anonim';
      const customerEmail = address?.email || o.user?.email || 'N/A';
      const customerPhone = address?.phone || o.user?.phone || 'N/A';
      const streetAddress = address?.address || o.user?.address || 'Fără stradă specificată';
      const city = address?.city || '';
      const county = address?.county || '';
      const notes = address?.notes || '';
      const postalCode = address?.postalCode || '';
      const deliveryFee = Number(address?.deliveryFee) || 19;
      const subtotal = Number(address?.subtotal) || 0;
      const discountAmount = Number(address?.discountAmount) || 0;
      const promoCode = address?.promoCode || null;

      const fullAddressFormatted = [
        streetAddress,
        city ? city : '',
        county ? `Jud. ${county}` : '',
        postalCode ? `CP ${postalCode}` : '',
      ]
        .filter(Boolean)
        .join(', ');

      const copyableAwbText = `DESTINATAR: ${customerName}
TELEFON: ${customerPhone}
EMAIL: ${customerEmail}
ADRESĂ LIVRARE: ${streetAddress}
LOCALITATE: ${city}
JUDEȚ: ${county}${postalCode ? `\nCOD POȘTAL: ${postalCode}` : ''}${notes ? `\nMENȚIUNI CURIER: ${notes}` : ''}
VALOARE RAMBURS: ${
        o.paymentMethod === 'CARD_ONLINE'
          ? '0 LEI (Achitat Online Card)'
          : `${(isVendor ? vendorItemsTotal : Number(o.totalAmount)).toFixed(2)} LEI`
      }`;

      return {
        id: o.id,
        orderNumber: `TS-${o.id.slice(-6).toUpperCase()}`,
        status: o.status,
        totalAmount: isVendor ? vendorItemsTotal : Number(o.totalAmount),
        subtotal,
        deliveryFee,
        discountAmount,
        promoCode,
        paymentMethod: o.paymentMethod,
        customerName,
        customerEmail,
        customerPhone,
        streetAddress,
        city,
        county,
        postalCode,
        notes,
        fullAddressFormatted,
        copyableAwbText,
        createdAt: o.createdAt.toISOString(),
        items: o.orderItems.map((item) => {
          const productImages = safeJsonParse<string[]>(item.product?.images, [
            '/images/product_laptop.jpg',
          ]);
          const productUrl = item.product?.slug
            ? SEOManager.buildProductUrl({
                slug: item.product.slug,
                id: item.product.id || item.productId,
                sku: item.product.sku,
              })
            : `/produse?search=${encodeURIComponent(item.product?.title || '')}`;

          const supplier = resolveProductSupplier({
            sku: item.product?.sku,
            title: item.product?.title,
            images: item.product?.images,
            attributes: item.product?.attributes,
          });

          return {
            id: item.id,
            title: item.product?.title || 'Produs TOPinStock',
            image: productImages[0] || '/images/product_laptop.jpg',
            price: Number(item.price),
            quantity: item.quantity,
            vendor: item.vendor?.storeName || 'Magazin Oficial',
            productUrl,
            sku: item.product?.sku || null,
            supplier,
          };
        }),
      };
    });
  } catch (error) {
    console.error('Error loading orders:', error);
    orders = [];
  }

  return <OrdersManager orders={orders} />;
}
