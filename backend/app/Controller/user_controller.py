from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException

from app.Service.user_service import UserService
from app.Schema.user_schema import UserCreate, UserResponse,UserLogin, TokenResponse
from app.Service.auth_service import AuthService
from fastapi import Response
from app.config import settings
from app.Dependencies.auth_dependency import get_current_user
from app.Model.user import User
from app.Service.exceptions import (
    EmailAlreadyRegisteredError,
    EmailNotFoundError,
    IncorrectPasswordError,
)



'''
Controller to handle the authencation for the user
'''
router = APIRouter(
    prefix="/users",
    tags=["Users"]
)

"""
function for return the userService class 
@return: instance of UserService
"""
def get_user_service():
    return UserService()

"""
function for returning the authService class
@return: instance of AuthService
"""
def get_auth_service():
    return AuthService()


"""
controller function to register a user

@return: UserResponse 
"""
@router.post("/register", response_model=UserResponse, status_code=201)
async def register_user(
    user: UserCreate,
    service: Annotated[AuthService, Depends(get_auth_service)]
):
    try:
        return await service.register(user)
    except EmailAlreadyRegisteredError as error:
        raise HTTPException(409, "Email already registered") from error

"""
controller function to login the user

@return: token(token to send back to the client)

"""
@router.post("/login", status_code=200)
async def login_user(
    user: UserLogin,
    response: Response,
    service: Annotated[AuthService, Depends(get_auth_service)]
):
    try:
        result = await service.login(user)
    except EmailNotFoundError as error:
        raise HTTPException(401, "Email Not Found") from error
    except IncorrectPasswordError as error:
        raise HTTPException(401, "Password incorrect") from error
    token = result["access_token"]
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure= settings.cookie_secure,
        samesite=settings.cookie_samesite,
        max_age= settings.access_token_expire_minutes * 60,
        path="/"
    )
    return {"message": "Login successful"}

@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie(
        key="access_token",
        path="/",
        secure = settings.cookie_secure,
        httponly=True,
        samesite=settings.cookie_samesite
    )
    return {"message": "Logged out successfully"}

@router.get("/me", response_model=UserResponse)
async def get_me(
    current_user: Annotated[User, Depends(get_current_user)]
):
    return UserResponse(
        id=str(current_user.id),
        firstName=current_user.firstName,
        lastName=current_user.lastName,
        email=current_user.email

    )