import random
import time
import json
import uuid
import os

# Carrega rotas se o arquivo existir
ROUTES_FILE = "routes_sp.json"
if os.path.exists(ROUTES_FILE):
    with open(ROUTES_FILE, 'r') as f:
        ROTAS_SP_DB = json.load(f)
else:
    ROTAS_SP_DB = []

# Dados logísticos realistas brasileiros
PRODUTOS = [
    {"name": "Smartphone Galaxy S24 Ultra", "category": "Eletrônicos", "weight": 0.23},
    {"name": "Notebook Dell XPS 13", "category": "Informática", "weight": 1.2},
    {"name": "Cadeira Ergonômica Herman Miller", "category": "Móveis", "weight": 18.5},
    {"name": "Cafeteira Espresso Profissional", "category": "Eletro", "weight": 8.0},
    {"name": "Kit Suplementação Premium", "category": "Saúde", "weight": 3.0},
    {"name": "Smart TV OLED 65\"", "category": "Eletrônicos", "weight": 25.0},
    {"name": "Bicicleta Aro 29 Alumínio", "category": "Esporte", "weight": 14.0},
    {"name": "Mixer de Mão Inox", "category": "Cozinha", "weight": 1.5},
    {"name": "Fone de Ouvido Noise Cancelling", "category": "Áudio", "weight": 0.3},
    {"name": "Drone 4K Profissional", "category": "Tecnologia", "weight": 0.9}
]

VEICULOS = [
    {"type": "truck", "speed": 0.002},
    {"type": "car", "speed": 0.003},
    {"type": "motorcycle", "speed": 0.005}
]

CLIENTES = ["João Silva", "Maria Oliveira", "Carlos Santos", "Ana Souza", "Pedro Costa", "Juliana Dias", "Roberto Alves"]
ENTREGADORES = ["Ricardo Lopes", "Fernanda Lima", "Marcos Rocha", "Bia Nunes", "Eduardo Vigas", "Sérgio Ramos", "Camila Lacerda"]

def generate_full_data():
    prod = random.choice(PRODUTOS)
    veic = random.choice(VEICULOS)
    rota = random.choice(ROTAS_SP_DB) if ROTAS_SP_DB else None
    
    hex_id = str(uuid.uuid4().hex[:8]).upper()
    
    # Se não houver rotas carregadas, usa um fallback (não deve acontecer)
    if not rota:
        base_lat, base_lng = -23.5505, -46.6333
        origin = {"lat": base_lat, "lng": base_lng, "address": "Centro SP"}
        destination = {"lat": base_lat + 0.05, "lng": base_lng + 0.05, "address": "Zona Norte SP"}
    else:
        origin = rota["start"]
        destination = rota["end"]

    return {
        "hexId": hex_id,
        "status": "in_transit",
        "productName": prod["name"],
        "category": prod["category"],
        "weight": prod["weight"],
        "streetName": origin["address"],
        "destinationAddress": destination["address"],
        "vehicleType": veic["type"],
        "speed": veic["speed"],
        "driverName": random.choice(ENTREGADORES),
        "clientName": random.choice(CLIENTES),
        "currentPos": {
            "lat": origin["lat"],
            "lng": origin["lng"]
        },
        "destinationPos": {
            "lat": destination["lat"],
            "lng": destination["lng"]
        },
        "originPos": {
            "lat": origin["lat"],
            "lng": origin["lng"]
        },
        "updatedAt": time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    }

if __name__ == "__main__":
    # Gera 5 entregas iniciais
    data = [generate_full_data() for _ in range(5)]
    print(json.dumps(data))
