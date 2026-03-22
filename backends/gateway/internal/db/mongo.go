package db

import (
	"context"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

var MongoClient *mongo.Client

func InitMongo() error {
	clientOptions := options.Client().ApplyURI("mongodb://localhost:27017")
	client, err := mongo.Connect(context.TODO(), clientOptions)
	if err != nil {
		return err
	}
	MongoClient = client
	return nil
}

func FindDocuments(collection string, userFilter []byte) ([]bson.M, error) {
	var filter bson.M
	bson.UnmarshalExtJSON(userFilter, true, &filter)
	coll := MongoClient.Database("vaultpay").Collection(collection)
	cursor, err := coll.Find(context.TODO(), filter)
	if err != nil {
		return nil, err
	}
	var results []bson.M
	cursor.All(context.TODO(), &results)
	return results, nil
}
