from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.config import settings
from routers.bio import router as bio_router

app = FastAPI(title=settings.app_name, version='1.0.0')
origins = [o.strip() for o in settings.cors_origins.split(',') if o.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins or ['*'], allow_credentials=True, allow_methods=['*'], allow_headers=['*'])

@app.get('/')
def root():
    return {'ok': True, 'service': 'BioDataset Scout'}

app.include_router(bio_router)
