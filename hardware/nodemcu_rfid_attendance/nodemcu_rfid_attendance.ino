/*
 * BVB Dakor - IoT Smart RFID Attendance Scanner
 * Hardware: NodeMCU ESP8266 (V1.0) + MFRC522 (RC522) + 16x2 I2C LCD + Active Buzzer
 *
 * Wiring Connections:
 *   RC522 RST  -> D3 (GPIO0)
 *   RC522 SDA  -> D4 (GPIO2)
 *   RC522 SCK  -> D5 (GPIO14)
 *   RC522 MISO -> D6 (GPIO12)
 *   RC522 MOSI -> D7 (GPIO13)
 *   RC522 3.3V -> 3V3 (NEVER connect RC522 to 5V!)
 *   RC522 GND  -> GND
 *
 *   I2C LCD SDA -> D2 (GPIO4)
 *   I2C LCD SCL -> D1 (GPIO5)
 *   I2C LCD VCC -> VIN / VU (5V)
 *   I2C LCD GND -> GND
 *
 *   Active Buzzer (+) -> D8 (GPIO15)
 *   Active Buzzer (-) -> GND
 *
 * Arduino IDE Libraries Required:
 *   - MFRC522 (by GithubCommunity)
 *   - LiquidCrystal_I2C (by Frank de Brabander)
 *   - ArduinoJson (v6/v7 by Benoit Blanchon)
 */

#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClientSecure.h>
#include <SPI.h>
#include <MFRC522.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <ArduinoJson.h>

// ====== CONFIGURE THESE SETTINGS ======
const char* WIFI_SSID     = "YOUR_CAMPUS_WIFI_NAME";
const char* WIFI_PASSWORD = "YOUR_CAMPUS_WIFI_PASSWORD";

// Example Vercel URL: "https://bvbdakor-2n8q.vercel.app/api/rfid/scan"
// Or Local PC URL:    "http://192.168.1.100:3000/api/rfid/scan"
const char* SERVER_URL    = "https://bvbdakor-2n8q.vercel.app/api/rfid/scan";
const char* RFID_SECRET   = "bvb_rfid_2026";
const char* DEVICE_NAME   = "NodeMCU-Class-01";
// ======================================

#define RST_PIN     D3
#define SS_PIN      D4
#define BUZZER_PIN  D8

MFRC522 mfrc522(SS_PIN, RST_PIN);
LiquidCrystal_I2C lcd(0x27, 16, 2); // Change 0x27 to 0x3F if your LCD uses 0x3F

void beep(int count, int durationMs) {
  for (int i = 0; i < count; i++) {
    digitalWrite(BUZZER_PIN, HIGH);
    delay(durationMs);
    digitalWrite(BUZZER_PIN, LOW);
    if (i < count - 1) delay(90);
  }
}

void showLcd(const String& line1, const String& line2) {
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print(line1.substring(0, 16));
  lcd.setCursor(0, 1);
  lcd.print(line2.substring(0, 16));
}

void setup() {
  Serial.begin(115200);
  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);

  Wire.begin(D2, D1);
  lcd.init();
  lcd.backlight();
  showLcd("BVB DAKOR ERP", "Connecting WiFi");

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(400);
    Serial.print(".");
  }
  Serial.println("\nWiFi Connected: " + WiFi.localIP().toString());

  SPI.begin();
  mfrc522.PCD_Init();
  beep(1, 120);
  showLcd("RFID Ready!", "Tap Your ID Card");
}

String readCardUid() {
  String uid = "";
  for (byte i = 0; i < mfrc522.uid.size; i++) {
    if (mfrc522.uid.uidByte[i] < 0x10) uid += "0";
    uid += String(mfrc522.uid.uidByte[i], HEX);
    if (i < mfrc522.uid.size - 1) uid += " ";
  }
  uid.toUpperCase();
  return uid;
}

void loop() {
  if (!mfrc522.PICC_IsNewCardPresent() || !mfrc522.PICC_ReadCardSerial()) {
    return;
  }

  String cardUid = readCardUid();
  Serial.println("Scanned UID: " + cardUid);
  showLcd("Scanning Card...", cardUid);

  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    String urlStr = String(SERVER_URL);

    bool begun = false;
    WiFiClientSecure httpsClient;
    WiFiClient httpClient;

    if (urlStr.startsWith("https://")) {
      httpsClient.setInsecure();
      begun = http.begin(httpsClient, urlStr);
    } else {
      begun = http.begin(httpClient, urlStr);
    }

    if (begun) {
      http.addHeader("Content-Type", "application/json");
      http.addHeader("x-rfid-secret", RFID_SECRET);

      String payload = "{\"cardUid\":\"" + cardUid + "\",\"deviceName\":\"" + String(DEVICE_NAME) + "\"}";
      int httpCode = http.POST(payload);
      String response = http.getString();
      http.end();

      Serial.println("HTTP " + String(httpCode) + ": " + response);

      JsonDocument doc;
      DeserializationError err = deserializeJson(doc, response);
      if (!err) {
        String l1 = doc["line1"] | "BVB Dakor";
        String l2 = doc["line2"] | "Status Checked";
        int beeps = doc["beepCount"] | 1;
        showLcd(l1, l2);
        beep(beeps, beeps == 1 ? 180 : 90);
      } else {
        showLcd("Server Error", "Code: " + String(httpCode));
        beep(3, 80);
      }
    } else {
      showLcd("HTTP Connect", "Failed!");
      beep(3, 80);
    }
  } else {
    showLcd("WiFi Disconnected", "Check Network");
    beep(3, 80);
  }

  mfrc522.PICC_HaltA();
  mfrc522.PCD_StopCrypto1();
  delay(2200);
  showLcd("RFID Ready!", "Tap Your ID Card");
}
