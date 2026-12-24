import { Download, ExternalLink, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { useIsMobile } from '@/hooks/use-mobile';

// Vista previa del PDF con opción de descargarlo o abrirlo aparte
export function PdfPreviewDialog({
    url,
    title,
    onClose,
}: {
    url: string | null;
    title: string;
    onClose: () => void;
}) {
    const isMobile = useIsMobile();
    const downloadUrl = url
        ? `${url}${url.includes('?') ? '&' : '?'}download=1`
        : '';

    return (
        <Dialog open={url !== null} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="flex h-[90vh] flex-col gap-4 sm:max-w-5xl">
                <div className="flex flex-wrap items-center justify-between gap-3 pr-8">
                    <div>
                        <DialogTitle>{title}</DialogTitle>
                        <DialogDescription>
                            Revísalo antes de descargarlo o compartirlo.
                        </DialogDescription>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" asChild>
                            <a
                                href={url ?? ''}
                                target="_blank"
                                rel="noreferrer"
                            >
                                <ExternalLink />
                                Abrir en pestaña nueva
                            </a>
                        </Button>
                        <Button
                            size="sm"
                            className="bg-brand text-white hover:opacity-90"
                            asChild
                        >
                            <a href={downloadUrl}>
                                <Download />
                                Descargar
                            </a>
                        </Button>
                    </div>
                </div>

                {/* Los navegadores de celular no muestran PDF dentro de un iframe */}
                {isMobile ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed text-center">
                        <FileText className="size-12 text-primary" />
                        <p className="max-w-xs text-sm text-muted-foreground">
                            En el celular el PDF se abre en el visor de tu
                            navegador.
                        </p>
                        <Button asChild>
                            <a
                                href={url ?? ''}
                                target="_blank"
                                rel="noreferrer"
                            >
                                Ver PDF
                            </a>
                        </Button>
                    </div>
                ) : (
                    url && (
                        <iframe
                            src={url}
                            title={title}
                            className="w-full flex-1 rounded-xl border bg-muted"
                        />
                    )
                )}
            </DialogContent>
        </Dialog>
    );
}
