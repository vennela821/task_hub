from fastapi import APIRouter, Header
from models.schemas import SigninSchema,SignupSchema

import httpx

router = APIRouter(prefix = "/authservice")

SPRING_URL = "http://localhost:8001/"

@router.post("/signup")
async def signup(U:SignupSchema):
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            SPRING_URL+'user/signup',
            json = U.model_dump()
        )
        return response.json()

@router.post("/signin")
async def signin(U:SigninSchema):
   async with httpx.AsyncClient() as client:
        response = await client.post(
            SPRING_URL+'user/signin',
            json = U.model_dump()
        )
        return response.json()

@router.get("/uinfo")
async def uinfo(Token:str = Header(...)):
   async with httpx.AsyncClient() as client:
        response = await client.get(
            SPRING_URL+'user/uinfo',
            headers = {"Token":Token}
        )
        return response.json()

@router.get("/getallusers/{page}/{size}")
async def getallusers(page:int, size:int, Token:str = Header(...)):
   async with httpx.AsyncClient() as client:
        response = await client.get(
            SPRING_URL+f'user/getallusers/{page}/{size}',
            headers = {"Token":Token}
        )
        return response.json()

@router.get("/getuser/{id}")
async def getuser(id:int, Token:str = Header(...)):
   async with httpx.AsyncClient() as client:
        response = await client.get(
            SPRING_URL+f'user/getuser/{id}',
            headers = {"Token":Token}
        )
        return response.json()

@router.post("/saveuser")
async def saveuser(U:dict, Token:str = Header(...)):
   async with httpx.AsyncClient() as client:
        response = await client.post(
            SPRING_URL+'user/saveuser',
            json = U,
            headers = {"Token":Token}
        )
        return response.json()

@router.put("/updateuser/{id}")
async def updateuser(id:int, U:dict, Token:str = Header(...)):
   async with httpx.AsyncClient() as client:
        response = await client.put(
            SPRING_URL+f'user/updateuser/{id}',
            json = U,
            headers = {"Token":Token}
        )
        return response.json()

@router.delete("/deleteuser/{id}")
async def deleteuser(id:int, Token:str = Header(...)):
   async with httpx.AsyncClient() as client:
        response = await client.delete(
            SPRING_URL+f'user/deleteuser/{id}',
            headers = {"Token":Token}
        )
        return response.json()

@router.get("/getallusers/{PAGE}/{SIZE}")
async def getAllUsers(PAGE: int, SIZE: int, Token:str = Header(...)):
   async with httpx.AsyncClient() as client:
        response = await client.get(
            SPRING_URL+ f'user/getallusers/{PAGE}/{SIZE}',
            headers = {"Token":Token}
        )
        return response.json()
