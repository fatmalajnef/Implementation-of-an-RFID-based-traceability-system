#include <SPI.h>           // Bibliothèque pour la communication SPI
#include <MFRC522.h>       // Bibliothèque pour utiliser le module RFID-RC522
#include <WiFi.h>          // Bibliothèque pour la connexion WiFi
#include <HTTPClient.h>    // Bibliothèque pour envoyer des requêtes HTTP


#define SS_PIN 5           // Pin de sélection du module RFID (SDA/SS)
#define RST_PIN 22         // Pin de reset du module RFID

const char* ssid = "Diva AP";                   // Nom du réseau WiFi
const char* password = "Diva@2024";       // Mot de passe du réseau WiFi
const char* serverName = "http://votre-serveur.com/api/rfid";  // URL du serveur pour envoyer les données


MFRC522 rfid(SS_PIN, RST_PIN);  // Création d'un objet MFRC522 en utilisant les pins définis

void setup() {
  Serial.begin(9600);               // Initialisation de la communication série à 9600 bauds
  SPI.begin();                      // Initialisation de la communication SPI
  rfid.PCD_Init();                  // Initialisation du module RFID
  Serial.println("Approchez votre carte RFID ou votre tag...");

  WiFi.begin(ssid, password);       // Connexion au réseau WiFi
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Connexion au WiFi...");
  }
  Serial.println("Connecté au WiFi");
}

void loop() {
  if (!rfid.PICC_IsNewCardPresent()) {
    return;  // Retourne si aucune nouvelle carte RFID n'est détectée
  }

  if (!rfid.PICC_ReadCardSerial()) {
    return;  // Retourne si la lecture de la carte échoue
  }

  // Lire l'UID de la carte
  String uidStr = "";
  for (byte i = 0; i < rfid.uid.size; i++) {
    uidStr += String(rfid.uid.uidByte[i] < 0x10 ? "0" : "");
    uidStr += String(rfid.uid.uidByte[i], HEX);
  }

  // Lire le temps en millis
  unsigned long scanTime = millis();

  // Afficher les informations
  Serial.print("UID de la carte : ");
  Serial.println(uidStr);
  Serial.print("Temps de scan (millis) : ");
  Serial.println(scanTime);

  // Envoyer les données à l'application web
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverName);
    http.addHeader("Content-Type", "application/x-www-form-urlencoded");

    String httpRequestData = "uid=" + uidStr + "&time=" + String(scanTime);
    int httpResponseCode = http.POST(httpRequestData);

    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.println(httpResponseCode);
      Serial.println(response);
    } else {
      Serial.print("Erreur de code HTTP : ");
      Serial.println(httpResponseCode);
    }

    http.end();
  } else {
    Serial.println("Erreur de connexion WiFi");
  }

  // Délai avant de pouvoir scanner une nouvelle carte
  delay(1000);
}
