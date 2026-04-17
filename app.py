from flask import Flask, request, jsonify, render_template
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime

app = Flask(__name__)

# MongoDB
client = MongoClient("mongodb://localhost:27017/")
db = client["hospital_db"]
patients = db["patients"]

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/patients", methods=["GET"])
def get_patients():
    query = {}
    if "search" in request.args:
        search = request.args["search"].lower()
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"disease": {"$regex": search, "$options": "i"}}
        ]
    if "doctor" in request.args and request.args["doctor"]:
        query["doctor"] = request.args["doctor"]
    
    patients_list = list(patients.find(query).sort("visit_date", -1))
    for p in patients_list:
        p["_id"] = str(p["_id"])
    return jsonify(patients_list)

@app.route("/patients", methods=["POST"])
def add_patient():
    data = request.json
    data["visit_date"] = datetime.now().isoformat()
    res = patients.insert_one(data)
    return jsonify({"_id": str(res.inserted_id)}), 201

@app.route("/patients/<_id>", methods=["PUT"])
def update_patient(_id):
    patients.update_one({"_id": ObjectId(_id)}, {"$set": request.json})
    return jsonify({"_id": _id})

@app.route("/patients/<_id>", methods=["DELETE"])
def delete_patient(_id):
    patients.delete_one({"_id": ObjectId(_id)})
    return jsonify({"deleted": True})

@app.route("/doctors", methods=["GET"])
def get_doctors():
    pipeline = [{"$group": {"_id": "$doctor"}}, {"$sort": {"_id": 1}}]
    doctors = [doc["_id"] for doc in patients.aggregate(pipeline)]
    return jsonify(list(set(doctors)))

if __name__ == "__main__":
    app.run(debug=True)