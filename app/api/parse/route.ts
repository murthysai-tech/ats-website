import { NextRequest, NextResponse } from "next/server";
export async function POST(req: NextRequest) {
  try {
    const pdfParse = require("pdf-parse");
    const mammoth = require("mammoth");
    
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let text = "";

    if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
      const data = await pdfParse(buffer);
      text = data.text;
    } else if (
      file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || 
      file.name.endsWith(".docx")
    ) {
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    } else {
      return NextResponse.json({ error: "Unsupported file format" }, { status: 400 });
    }

    return NextResponse.json({ text });
  } catch (error: any) {
    console.error("Error parsing file:", error);
    return NextResponse.json({ error: error.message || "Failed to parse file" }, { status: 500 });
  }
}
