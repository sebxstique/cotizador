import { LegalPage } from '@/components/legal-page';
import type { LegalSection } from '@/components/legal-page';

const sections: LegalSection[] = [
    {
        title: 'Qué es Cotizador',
        body: (
            <p>
                Cotizador es una herramienta para crear, enviar y hacer
                seguimiento a cotizaciones. Una cotización es una oferta
                comercial: no es una factura ni reemplaza la factura electrónica
                exigida por la DIAN.
            </p>
        ),
    },
    {
        title: 'Responsabilidad sobre la información',
        body: (
            <p>
                Cada negocio es responsable de los precios, impuestos,
                retenciones y datos que incluye en sus cotizaciones. Los valores
                tributarios que sugiere la aplicación son de referencia y pueden
                cambiar con la normativa; verifícalos con tu contador.
            </p>
        ),
    },
    {
        title: 'Aceptación de cotizaciones',
        body: (
            <p>
                Cuando un cliente acepta una cotización en línea, se guarda una
                constancia con su nombre, documento, fecha, hora y dirección IP,
                conforme a la Ley 527 de 1999 sobre mensajes de datos.
            </p>
        ),
    },
    {
        title: 'Uso adecuado',
        body: (
            <p>
                No está permitido usar la plataforma para enviar información
                falsa, suplantar a terceros o tratar datos personales sin
                autorización de sus titulares.
            </p>
        ),
    },
    {
        title: 'Datos personales',
        body: (
            <p>
                El tratamiento de datos se rige por nuestra política de
                tratamiento de datos personales, conforme a la Ley 1581 de 2012.
            </p>
        ),
    },
];

export default function Terms() {
    return (
        <LegalPage
            title="Términos de uso"
            updated="24 de diciembre de 2026"
            sections={sections}
        />
    );
}
