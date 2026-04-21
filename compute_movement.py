import sys
import json
import math

def calculate_step(current, dest, speed):
    lat1, lng1 = current["lat"], current["lng"]
    lat2, lng2 = dest["lat"], dest["lng"]
    
    # Diferença vetorial
    dx = lat2 - lat1
    dy = lng2 - lng1
    
    # Distância Euclidiana (simplificada para movimento pequeno)
    distance = math.sqrt(dx**2 + dy**2)
    
    if distance < speed:
        # Chegou no destino
        return {
            "currentPos": {"lat": lat2, "lng": lng2},
            "status": "delivered"
        }
    
    # Normalização do vetor de movimento
    ratio = speed / distance
    new_lat = lat1 + dx * ratio
    new_lng = lng1 + dy * ratio
    
    return {
        "currentPos": {"lat": new_lat, "lng": new_lng},
        "status": "in_transit"
    }

if __name__ == "__main__":
    try:
        input_data = sys.stdin.read()
        if not input_data:
            sys.exit(0)
            
        delivery = json.loads(input_data)
        
        # Pega a velocidade definida no objeto ou usa um padrão
        speed = delivery.get("speed", 0.002)
        
        current = delivery["currentPos"]
        dest = delivery["destinationPos"]
        
        result = calculate_step(current, dest, speed)
        
        delivery["currentPos"] = result["currentPos"]
        delivery["status"] = result["status"]
        
        print(json.dumps(delivery))
    except Exception as e:
        # Em caso de erro, retorna o input original sem mudanças
        try:
            print(input_data)
        except:
            pass
