declare module 'pdf-parse' {
  interface PDFInfo {
    version?: string
    isEncrypted?: boolean
  }
  interface PDFMetadata {}
  interface PDFParseResult {
    numpages: number
    numrender: number
    info: PDFInfo
    metadata?: PDFMetadata
    text: string
    version?: string
  }
  function pdf(input: Buffer | Uint8Array, options?: any): Promise<PDFParseResult>
  export default pdf
}
