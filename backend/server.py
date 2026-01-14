from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Dict, Optional
import uuid
from datetime import datetime, timezone
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Enums
class PeriodoType(str, Enum):
    DIA = "dia"
    SEMANA = "semana"
    MES = "mes"
    ANO = "ano"

# Models
class Employee(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nome: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class EmployeeCreate(BaseModel):
    nome: str

class Sale(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    data: str  # Data da venda (DD/MM/YYYY)
    produto: str
    valor_custo: float
    valor_venda: float
    endereco_cliente: str
    data_hora_entrega: str  # Data e hora completa (DD/MM/YYYY HH:MM)
    lucro_funcionarios: Dict[str, float]  # {"funcionario_id": valor_lucro}
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SaleCreate(BaseModel):
    data: str
    produto: str
    valor_custo: float
    valor_venda: float
    endereco_cliente: str
    data_hora_entrega: str
    lucro_funcionarios: Dict[str, float]

class SaleStats(BaseModel):
    total_vendas: int
    receita_total: float
    lucro_total: float
    custo_total: float
    ticket_medio: float

# Employee Routes
@api_router.post("/funcionarios", response_model=Employee)
async def create_employee(input: EmployeeCreate):
    employee_dict = input.model_dump()
    employee_obj = Employee(**employee_dict)
    
    doc = employee_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.employees.insert_one(doc)
    return employee_obj

@api_router.get("/funcionarios", response_model=List[Employee])
async def get_employees():
    employees = await db.employees.find({}, {"_id": 0}).to_list(1000)
    
    for emp in employees:
        if isinstance(emp['created_at'], str):
            emp['created_at'] = datetime.fromisoformat(emp['created_at'])
    
    return employees

@api_router.delete("/funcionarios/{employee_id}")
async def delete_employee(employee_id: str):
    result = await db.employees.delete_one({"id": employee_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Funcionário não encontrado")
    return {"message": "Funcionário deletado com sucesso"}

# Sales Routes
@api_router.post("/vendas", response_model=Sale)
async def create_sale(input: SaleCreate):
    sale_dict = input.model_dump()
    sale_obj = Sale(**sale_dict)
    
    doc = sale_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.sales.insert_one(doc)
    return sale_obj

@api_router.get("/vendas", response_model=List[Sale])
async def get_sales():
    sales = await db.sales.find({}, {"_id": 0}).to_list(10000)
    
    for sale in sales:
        if isinstance(sale['created_at'], str):
            sale['created_at'] = datetime.fromisoformat(sale['created_at'])
    
    return sales

@api_router.get("/vendas/{sale_id}", response_model=Sale)
async def get_sale(sale_id: str):
    sale = await db.sales.find_one({"id": sale_id}, {"_id": 0})
    if not sale:
        raise HTTPException(status_code=404, detail="Venda não encontrada")
    
    if isinstance(sale['created_at'], str):
        sale['created_at'] = datetime.fromisoformat(sale['created_at'])
    
    return sale

@api_router.delete("/vendas/{sale_id}")
async def delete_sale(sale_id: str):
    result = await db.sales.delete_one({"id": sale_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Venda não encontrada")
    return {"message": "Venda deletada com sucesso"}

@api_router.get("/vendas/stats/resumo", response_model=SaleStats)
async def get_sales_stats():
    sales = await db.sales.find({}, {"_id": 0}).to_list(10000)
    
    if not sales:
        return SaleStats(
            total_vendas=0,
            receita_total=0.0,
            lucro_total=0.0,
            custo_total=0.0,
            ticket_medio=0.0
        )
    
    total_vendas = len(sales)
    receita_total = sum(sale['valor_venda'] for sale in sales)
    custo_total = sum(sale['valor_custo'] for sale in sales)
    lucro_total = receita_total - custo_total
    ticket_medio = receita_total / total_vendas if total_vendas > 0 else 0.0
    
    return SaleStats(
        total_vendas=total_vendas,
        receita_total=receita_total,
        lucro_total=lucro_total,
        custo_total=custo_total,
        ticket_medio=ticket_medio
    )

@api_router.get("/vendas/grafico/periodo")
async def get_sales_by_period(periodo: str = "mes", data_inicio: Optional[str] = None, data_fim: Optional[str] = None):
    """
    Retorna dados de vendas agrupados por período
    periodo: dia, semana, mes, ano
    data_inicio, data_fim: DD/MM/YYYY (opcional)
    """
    sales = await db.sales.find({}, {"_id": 0}).to_list(10000)
    
    # Aqui seria implementada lógica mais complexa de agrupamento
    # Por simplicidade, retornar dados básicos para o frontend processar
    return {
        "periodo": periodo,
        "vendas": sales
    }

@api_router.get("/vendas/grafico/funcionarios")
async def get_sales_by_employee():
    """
    Retorna vendas agrupadas por funcionário
    """
    sales = await db.sales.find({}, {"_id": 0}).to_list(10000)
    employees = await db.employees.find({}, {"_id": 0}).to_list(1000)
    
    # Calcular lucro total por funcionário
    lucro_por_funcionario = {}
    vendas_por_funcionario = {}
    
    for emp in employees:
        lucro_por_funcionario[emp['id']] = 0.0
        vendas_por_funcionario[emp['id']] = 0
    
    for sale in sales:
        for func_id, lucro in sale.get('lucro_funcionarios', {}).items():
            if func_id in lucro_por_funcionario:
                lucro_por_funcionario[func_id] += lucro
                vendas_por_funcionario[func_id] += 1
    
    resultado = []
    for emp in employees:
        resultado.append({
            "funcionario_id": emp['id'],
            "funcionario_nome": emp['nome'],
            "total_lucro": lucro_por_funcionario.get(emp['id'], 0.0),
            "total_vendas": vendas_por_funcionario.get(emp['id'], 0)
        })
    
    return resultado

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()