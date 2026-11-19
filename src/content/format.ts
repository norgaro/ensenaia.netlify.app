// Reemplazo de marcadores {actual}, {total}, {tituloSeccion}… en los textos del contenido.

export type TemplateValues = Readonly<Record<string, string | number>>;

/**
 * Completa las variables de una plantilla. Si falta un valor, deja la variable tal cual
 * (el validador de contenido ya garantiza que la plantilla use las variables correctas).
 */
export function formatTemplate(template: string, values: TemplateValues): string {
  return template.replace(/\{([^{}]+)\}/g, (match, name: string) => {
    const value = values[name];
    return value === undefined ? match : String(value);
  });
}
