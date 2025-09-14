//事前にDatabaseIdの取得方法
//https://api.notion.com/v1/search
//headers
//Notion-Version: 2022-06-28
//Content-Type: application/json

//NotionAPIを使う
function getNotionData(notionApiToken,databaseId,query) {

  // Notionデータベースからデータを取得するエンドポイント
  var apiUrl = "https://api.notion.com/v1/databases/" + databaseId + "/query";

  // ヘッダーに必要な情報を設定
  var headers = {
    "Authorization": "Bearer " + notionApiToken,
    "Notion-Version": "2022-06-28", // Notion APIのバージョン
    "Content-Type": "application/json",
  };

  // データベースのクエリを作成
 // var query = {
 //   "sorts": [
      // {
      //   "property": "Date",
      //   "direction": "ascending"
      // }
//    ]
//  };
  // const query = {
  //   filter: {
  //     // ここにフィルタリング条件を指定
  //     properties: {
  //       "Status": {
  //         "equals": "対象データ"
  //       }
  //     }
  //   }
  // };

  // Notion APIにリクエストを送信
  var response = UrlFetchApp.fetch(apiUrl, {
    method: "post",
    headers: headers,
    payload: JSON.stringify(query),
  });

  // レスポンスの解析
  var responseData = JSON.parse(response.getContentText());

  // データの取得と表示
  var calendarData = responseData.results;

  return calendarData ;

}

// Notionにデータを登録する関数
// function addToNotion(data) {
  
//   // Notion APIにデータを登録する処理を実行
//   // 以下は例としてのコードで、実際にはNotion APIの仕様に従ってリクエストを組み立てる必要があります
//   var apiUrl = "https://api.notion.com/v1/pages";
//   var headers = {
//     "Authorization": "Bearer " + notionApiToken,
//     "Content-Type": "application/json",
//   };
//   var payload = {
//     parent: { database_id: databaseId },
//     properties: {
//       // ここにデータをNotionデータベースのフィールドにマッピング
//       // 例: title: [{ text: { content: data } }]
//     },
//   };

//   var options = {
//     method: "post",
//     headers: headers,
//     payload: JSON.stringify(payload),
//   };

//   // Notion APIにリクエストを送信
//   var response = UrlFetchApp.fetch(apiUrl, options);
//   var responseData = JSON.parse(response.getContentText());
//   Logger.log("Notion API Response:", responseData);
// }