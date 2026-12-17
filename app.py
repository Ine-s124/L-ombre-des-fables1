
from flask import Flask, send_from_directory, jsonify
import serial

app = Flask(__name__)

# Configuration Arduino
PORT = "COM7"
BAUDRATE = 9600

arduino = None

def connecter_arduino():
    global arduino
    try:
        arduino = serial.Serial(PORT, BAUDRATE, timeout=2)
        return True
    except serial.SerialException as erreur:
        print("Erreur de connexion Arduino :", erreur)
        return False

@app.route("/")
def accueil():
    return send_from_directory(".", "index.html")

@app.route("/<path:nom_fichier>")
def fichiers(nom_fichier):
    return send_from_directory(".", nom_fichier)

@app.route("/commande/<doigt>/<int:angle>")
def commande(doigt, angle):
    global arduino

    if doigt not in ["pouce", "index", "majeur", "annulaire", "auriculaire"]:
        return jsonify({"erreur": "Doigt inconnu"}), 400

    angle = max(45, min(130, angle))

    if arduino is None or not arduino.is_open:
        return jsonify({"erreur": "Arduino non connecté"}), 503

    arduino.write(f"{doigt} {angle}\n".encode("utf-8"))

    return jsonify({"message": "Commande envoyée", "doigt": doigt, "angle": angle})

@app.route("/etat")
def etat():
    connecte = arduino is not None and arduino.is_open

    return jsonify({
        "connecte": connecte
    })

if __name__ == "__main__":
    connecter_arduino()
    app.run(host="127.0.0.1", port=5000, debug=False)
