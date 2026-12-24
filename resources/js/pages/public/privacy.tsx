import { LegalPage } from '@/components/legal-page';
import type { LegalSection } from '@/components/legal-page';

// Estructura según la Ley 1581 de 2012 y el Decreto 1074 de 2015 (Decreto 1377 de 2013)
const sections: LegalSection[] = [
    {
        title: 'Responsable del tratamiento',
        body: (
            <p>
                Cotizador es responsable del tratamiento de los datos de las
                personas que crean una cuenta. Cada negocio que usa la
                plataforma es responsable de los datos de sus propios clientes,
                y Cotizador actúa como encargado de tratarlos por cuenta de ese
                negocio.
            </p>
        ),
    },
    {
        title: 'Datos que tratamos',
        body: (
            <ul className="list-disc space-y-1 pl-5">
                <li>
                    De los usuarios: nombre, correo, datos del negocio (razón
                    social, documento, contacto y datos de pago).
                </li>
                <li>
                    De los clientes de cada negocio: nombre, documento, celular,
                    correo y dirección.
                </li>
                <li>
                    Al responder una cotización: nombre, documento, fecha, hora,
                    dirección IP y navegador, como constancia de la respuesta
                    (Ley 527 de 1999).
                </li>
            </ul>
        ),
    },
    {
        title: 'Finalidades',
        body: (
            <ul className="list-disc space-y-1 pl-5">
                <li>Crear, enviar y hacer seguimiento a cotizaciones.</li>
                <li>
                    Dejar constancia de la aceptación o el rechazo de una
                    cotización.
                </li>
                <li>Enviar notificaciones sobre la actividad de la cuenta.</li>
                <li>Cumplir obligaciones legales y atender requerimientos.</li>
            </ul>
        ),
    },
    {
        title: 'Derechos del titular',
        body: (
            <>
                <p>Como titular de los datos puedes:</p>
                <ul className="list-disc space-y-1 pl-5">
                    <li>Conocer, actualizar y rectificar tus datos.</li>
                    <li>Solicitar prueba de la autorización otorgada.</li>
                    <li>Ser informado sobre el uso que se da a tus datos.</li>
                    <li>
                        Presentar quejas ante la Superintendencia de Industria y
                        Comercio.
                    </li>
                    <li>
                        Revocar la autorización o pedir la supresión de los
                        datos cuando no exista un deber legal de conservarlos.
                    </li>
                    <li>Acceder gratuitamente a tus datos.</li>
                </ul>
            </>
        ),
    },
    {
        title: 'Consultas y reclamos',
        body: (
            <p>
                Las consultas se responden en un máximo de diez (10) días
                hábiles y los reclamos en un máximo de quince (15) días hábiles,
                según los artículos 14 y 15 de la Ley 1581 de 2012. Puedes
                eliminar tu cuenta y sus datos en cualquier momento desde
                Ajustes → Perfil.
            </p>
        ),
    },
    {
        title: 'Seguridad',
        body: (
            <p>
                Cada negocio solo accede a su propia información. Los enlaces
                públicos de las cotizaciones usan identificadores únicos
                imposibles de adivinar, y puedes activar la verificación en dos
                pasos.
            </p>
        ),
    },
    {
        title: 'Vigencia',
        body: (
            <p>
                Esta política rige desde su publicación. Los datos se conservan
                mientras la cuenta esté activa o mientras exista una obligación
                legal de hacerlo.
            </p>
        ),
    },
];

export default function Privacy() {
    return (
        <LegalPage
            title="Política de tratamiento de datos personales"
            updated="24 de diciembre de 2026"
            sections={sections}
        />
    );
}
