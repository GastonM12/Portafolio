import { Language } from '../../../context/LanguageContext';

const files = import.meta.glob<string>('../../../assets/reos/*.webp', { eager: true, import: 'default' });
const shot = (name: string) => files[`../../../assets/reos/${name}.webp`];

type Text = Record<Language, string>;

interface Line {
    /** Nombre de la captura en `assets/reos`. La versión de teléfono termina en `-cel`. */
    shot: string;
    name: Text;
    /** Lo que en un ticket sería el precio. */
    value: Text;
    text: Text;
    /** Lo que muestra el visor de la caja, nombre y dato. En mayúsculas, sin tildes y hasta 15 signos. */
    sign: Text;
    data: Text;
    alt: Text;
}

/** El recorrido de una venta: se pesa, se escanea, se cobra, se factura, se imprime y se manda. */
const lines: Line[] = [
    {
        shot: 'mostrador',
        name: { es: 'App de escritorio', en: 'Desktop app' },
        value: { es: 'Windows', en: 'Windows' },
        text: {
            es: 'El mostrador completo, manejado con el teclado: pesar, cargar, cobrar e imprimir sin tocar el mouse. Se actualiza sola.',
            en: 'The whole counter, run from the keyboard: weigh, add, charge and print without touching the mouse. It updates itself.',
        },
        sign: { es: 'APP WINDOWS', en: 'WINDOWS APP' },
        data: { es: 'VENTA EN CURSO', en: 'OPEN SALE' },
        alt: {
            es: 'Mostrador de REOS con cinco productos cargados, el peso de la balanza y el total a cobrar',
            en: 'The REOS counter with five products added, the weight on the scale and the total to charge',
        },
    },
    {
        shot: 'balanza',
        name: { es: 'Balanzas', en: 'Scales' },
        value: { es: 'Kretz, Systel, Toledo', en: 'Kretz, Systel, Toledo' },
        text: {
            es: 'Conectada a la caja, el peso entra solo a la venta. Nadie tipea kilos ni precios.',
            en: 'Wired to the till, the weight goes straight into the sale. Nobody types kilos or prices.',
        },
        sign: { es: 'BALANZA', en: 'SCALE' },
        data: { es: '1,450 KG', en: '1.450 KG' },
        alt: {
            es: 'El peso de la balanza en vivo, 1,450 kg, y el precio de cada producto calculado con ese peso',
            en: 'Live weight from the scale, 1.450 kg, and the price of each product worked out from it',
        },
    },
    {
        shot: 'lector',
        name: { es: 'Lector de códigos', en: 'Barcode reader' },
        value: { es: 'EAN y UPC', en: 'EAN and UPC' },
        text: {
            es: 'Lee los productos envasados y también las etiquetas de la balanza, que llevan el peso adentro del código.',
            en: 'Reads packaged goods and also the labels from the scale, which carry the weight inside the code.',
        },
        sign: { es: 'LECTOR', en: 'READER' },
        data: { es: '2000101014508', en: '2000101014508' },
        alt: {
            es: 'Una etiqueta de balanza con código de barras y la venta donde entró con su peso y su precio',
            en: 'A scale label with a barcode and the sale it landed in, with its weight and price',
        },
    },
    {
        shot: 'mercadopago',
        name: { es: 'Mercado Pago', en: 'Mercado Pago' },
        value: { es: 'QR en la caja', en: 'QR at the till' },
        text: {
            es: 'El QR ya trae el monto y el pago se confirma solo. El cajero no tiene que mirar el celular de nadie.',
            en: 'The QR already carries the amount and the payment confirms itself. No need to check anyone’s phone.',
        },
        sign: { es: 'MERCADO PAGO', en: 'MERCADO PAGO' },
        data: { es: '$ 38.513,00', en: '$ 38,513.00' },
        alt: {
            es: 'Ventana de cobro con QR de Mercado Pago por 38.513 pesos, esperando la confirmación',
            en: 'Mercado Pago QR payment window for 38,513 pesos, waiting for confirmation',
        },
    },
    {
        shot: 'arca',
        name: { es: 'Factura electrónica', en: 'E-invoicing' },
        value: { es: 'ARCA', en: 'ARCA' },
        text: {
            es: 'Facturas A, B y C y notas de crédito, con CAE y QR oficial. Si ARCA se cae, la venta queda en cola y se factura sola.',
            en: 'Official invoices and credit notes through ARCA, Argentina’s tax agency. If ARCA goes down, the sale waits in line and gets invoiced on its own.',
        },
        sign: { es: 'ARCA', en: 'ARCA' },
        data: { es: 'FACTURA B', en: 'INVOICE B' },
        alt: {
            es: 'Factura B impresa, con el detalle de la venta, el código QR y el número de CAE',
            en: 'Printed type B invoice with the sale details, the QR code and the CAE number',
        },
    },
    {
        shot: 'termico',
        name: { es: 'Ticket térmico', en: 'Thermal receipt' },
        value: { es: '58 y 80 mm', en: '58 and 80 mm' },
        text: {
            es: 'Sale apenas se cobra, con el logo del comercio. También en PDF, en hoja A4.',
            en: 'Printed as soon as the sale is charged, with the shop’s logo. Also as an A4 PDF.',
        },
        sign: { es: 'TICKET', en: 'RECEIPT' },
        data: { es: 'IMPRIMIENDO...', en: 'PRINTING...' },
        alt: {
            es: 'Vista previa del ticket, con papel de 80 o de 58 milímetros y la configuración de la impresora',
            en: 'Receipt preview with 80 or 58 millimetre paper and the printer settings',
        },
    },
    {
        shot: 'whatsapp',
        name: { es: 'WhatsApp', en: 'WhatsApp' },
        value: { es: 'comprobantes', en: 'receipts' },
        text: {
            es: 'La factura le llega al cliente por WhatsApp. El resumen de los que compran fiado, también.',
            en: 'Customers get their invoice on WhatsApp. So do the statements of those who buy on credit.',
        },
        sign: { es: 'WHATSAPP', en: 'WHATSAPP' },
        data: { es: 'ENVIADO', en: 'SENT' },
        alt: {
            es: 'Avisos del sistema: factura enviada a la impresora térmica y comprobante enviado por WhatsApp',
            en: 'System messages: invoice sent to the thermal printer and receipt sent on WhatsApp',
        },
    },
    {
        shot: 'sininternet',
        name: { es: 'Sin internet', en: 'No internet' },
        value: { es: 'sigue vendiendo', en: 'keeps selling' },
        text: {
            es: 'Guarda todo en la computadora y sincroniza cuando vuelve la conexión, sin duplicar ventas.',
            en: 'Everything is saved on the computer and synced when the connection comes back, with no duplicate sales.',
        },
        sign: { es: 'SIN INTERNET', en: 'NO INTERNET' },
        data: { es: 'SIGUE VENDIENDO', en: 'STILL SELLING' },
        alt: {
            es: 'El mostrador en modo offline, con dos operaciones en cola y otra venta en curso',
            en: 'The counter in offline mode, with two operations queued and another sale in progress',
        },
    },
    {
        shot: 'pedidos',
        name: { es: 'Sitio de pedidos', en: 'Orders site' },
        value: { es: 'uno por comercio', en: 'one per shop' },
        text: {
            es: 'Cada comercio tiene su tienda online con link propio. El cliente arma el pedido y entra directo al panel.',
            en: 'Each shop gets an online store with its own link. Orders land straight in the panel.',
        },
        sign: { es: 'PEDIDOS WEB', en: 'WEB ORDERS' },
        data: { es: 'PEDIDO NUEVO', en: 'NEW ORDER' },
        alt: {
            es: 'La tienda online en el celular, el carrito del cliente y la bandeja donde el comercio recibe los pedidos',
            en: 'The online store on a phone, the customer’s cart and the board where the shop receives orders',
        },
    },
    {
        shot: 'pwa',
        name: { es: 'Panel en el celular', en: 'Panel on your phone' },
        value: { es: 'PWA', en: 'PWA' },
        text: {
            es: 'El dueño mira ventas, stock y pedidos desde donde esté. Se instala como una app y manda avisos.',
            en: 'The owner checks sales, stock and orders from anywhere. It installs like an app and sends notifications.',
        },
        sign: { es: 'PWA', en: 'PWA' },
        data: { es: '$ 1.860.326,80', en: '$ 1,860,326.80' },
        alt: {
            es: 'Tres pantallas del panel en el celular: ventas del día, facturación de la semana y pedidos',
            en: 'Three phone screens of the panel: today’s sales, the week’s billing and orders',
        },
    },
    {
        shot: 'panel',
        name: { es: 'Y además', en: 'And also' },
        value: { es: '', en: '' },
        text: {
            es: 'Stock, caja por turnos, proveedores, fiados, vencimientos, desposte, recetas, libro IVA, acceso para el contador, varias sucursales y publicaciones para Instagram.',
            en: 'Stock, till shifts, suppliers, store credit, expiry dates, butchering yield, recipes, VAT books, accountant access, several branches and Instagram posts.',
        },
        sign: { es: 'REOS', en: 'REOS' },
        data: { es: '96 VENTAS HOY', en: '96 SALES TODAY' },
        alt: {
            es: 'Panel de administración con las ventas del día, la facturación de la semana y las alertas de stock',
            en: 'Admin panel with today’s sales, the week’s billing and stock alerts',
        },
    },
];

export const getLines = (lang: Language) =>
    lines.map((l) => ({
        id: l.shot,
        name: l.name[lang],
        value: l.value[lang],
        text: l.text[lang],
        sign: l.sign[lang],
        data: l.data[lang],
        alt: l.alt[lang],
        image: shot(l.shot),
        imagePhone: shot(`${l.shot}-cel`),
    }));

export const cover = shot('mostrador');

export const sites = [
    { label: 'reos.ar', url: 'https://reos.ar' },
    { label: 'app.reos.ar', url: 'https://app.reos.ar' },
];
