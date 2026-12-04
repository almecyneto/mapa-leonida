export interface VideoRef { url: string; titulo: string; canal: string }
export declare function idDoYoutube(url: string): string | null;
export declare function linkDoVideo(url: string): string | null;
export declare function validarVideos(dados: unknown): Record<string, VideoRef[]>;
export declare function buscaNoYoutube(titulo: string, original?: string): string;
