
from contextlib import asynccontextmanager
from app.config import settings
from fastapi import FastAPI
from pymongo import AsyncMongoClient
from beanie import init_beanie

from app.Model.user import User
from app.Model.profile import Profile
from app.Controller.user_controller import router as user_router
from app.Controller.profile_controller import router as profile_router
from fastapi.middleware.cors import CORSMiddleware

"""
entry point for the backend, creates the FastAPI app, initalizes MongoDB, registers routes
and allows frontend to call the API

"""



#connects to MongoDB when the app starts
@asynccontextmanager
async def lifespan(app: FastAPI):
    client = AsyncMongoClient(
        settings.mongodb_uri
    )

    #initalizes Beanie, lets python work with MongoDB through models 
    await init_beanie(
        database= client[settings.database_name],
        document_models=[User, Profile]
    )
    yield
    await client.close()

#creates API and tell FastAPI to use startup/shutdown process 
app = FastAPI(lifespan=lifespan)

#connect the routes from user_controller to the application
app.include_router(user_router)
app.include_router(profile_router)

@app.get("/")
async def home():
    return {"message" : "Job Project API is running"}


#CORS, tells the browser that these two frontend addresses can access the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

