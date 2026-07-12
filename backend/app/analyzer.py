import io
import json
import os
from pypdf import PdfReader
from google import genai
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

def extract_text_from_pdf(file_bytes):
    pdf_file = io.BytesIO(file_bytes)
    reader = PdfReader(pdf_file)
    text = ""
    for page in reader.pages:
        text += page.extract_text()
    return text

def analyze_resume(text: str):
    response = client.models.generate_content(
        model="gemini-3.5-flash",
        contents=f"""
You are an ATS resume analyzer.
Analyze the resume below and return ATS score and feedback.

Resume:
{text}

Return in JSON format with:
- ats_score (0-100)
- summary
- strengths
- weaknesses

Rules:
- Output ONLY JSON
- No extra text or markdown formatting blocks like ```json
"""
    )
    try:
        #returning gemini response
        return json.loads(response.text)
    
    except Exception:
        return {"error": "Failed to parse JSON response from Gemini", "raw": response.text}
