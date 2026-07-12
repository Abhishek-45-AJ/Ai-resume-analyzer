from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from .analyzer import extract_text_from_pdf, analyze_resume
# from app.database import users_collection, analysis_collection
import json

app = FastAPI()

# Enable CORS so React can safely speak to FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # React Vite url
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/analyze")
async def handle_analysis(
    # email: str = Form(...), 
    # name: str = Form(...), 
    file: UploadFile = File(...)
):
    try:

        # 1. Upsert (Save/Update) user details in MongoDB
        # await users_collection.update_one(
        #     {"email": email},
        #     {"$set": {"name": name}},
        #     upsert=True
        # )
    
        # 2. Process file in-memory
        file_bytes = await file.read()
        resume_text = extract_text_from_pdf(file_bytes)
    
        # 3. Request Gemini Analysis
        analysis_result = analyze_resume(resume_text)
    
        # 4. Save analysis history to MongoDB
        # record = {
        #     "email": email,
        #     "filename": file.filename,
        #     "analysis": analysis_result
        # }
        # await analysis_collection.insert_one(record)
        
        return {"status": "success", "data": analysis_result}
    except Exception as e:
        # Fallback system to keep your backend alive if a file is corrupt or API keys fail
        return {"status": "error", "message": str(e)}
