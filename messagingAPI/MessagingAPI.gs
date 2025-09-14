
//notionのAPIトークン
const NOTHION_API_TOKEIN = '';
//notion 作業一覧 (DB データベースID)
const NOTION_WORKLIST_DB_ID = '';
//notion 作業詳細 (DB データベースID)
const NOTION_WORKDETAIL_DB_ID = '';

const LINE_MESSAGING_API_ACCESS_TOKEN = ''



function doPost(e) {

  // LINE Messaging APIのWebhookイベントを受け取る
  var events = JSON.parse(e.postData.contents).events;
  
  // イベントが存在する場合
  if (events && events.length > 0) {
    var event = events[0];
    
    // テキストメッセージの場合
    if (event.type === 'message' && event.message.type === 'text') {
      var replyToken = event.replyToken;
      
      const textList = event.message.text.split(':');

      const query = {};

      let payload = {};

      console.log(textList);

      if(event.message.text === 'startItem'){
        //初回起動
        payload = startAction(replyToken);
      }else if(textList.length === 2 && textList[0] === 'selectTitle'){
        //タイトル選択時
        payload = selectTitle(replyToken,textList[1],'');
      }else if(textList.length === 2 && textList[0] === 'ST'){
         payload = selectTitle(replyToken,textList[1].split('\r\n')[0],event.message.text);
      }

      // LINE Messaging APIにPOSTリクエストを送信
      UrlFetchApp.fetch('https://api.line.me/v2/bot/message/reply', {
        method: 'post',
        contentType: 'application/json',
        headers: {
          'Authorization': `Bearer ${LINE_MESSAGING_API_ACCESS_TOKEN}` // チャンネルアクセストークンを設定
        },
        payload: JSON.stringify(payload)
      });
    }
  }
  
  return ContentService.createTextOutput(JSON.stringify({status: 'success'})).setMimeType(ContentService.MimeType.JSON);
}

function selectTitle(replyToken,TitleNum,getMessage){

  const query = {
  "filter": {
    "property": "番号",
    "rich_text": {
      "equals": TitleNum
    }
  },
  "sorts": [
    {
      "property": "ソート",
      "direction": "ascending"
    }
  ]
};

      //作業詳細リスト情報のデータを取得
      let workData = getNotionData(NOTHION_API_TOKEIN, NOTION_WORKDETAIL_DB_ID, query);

      let items = [];

      let messageRows = getMessage.split('\r\n');

      let replayText = `ST:${TitleNum}`;

      //送信メッセージの作成
      for(let i =0 ; workData.length  > i ; i++){

        const title = workData[i].properties['タイトル'].title[0].plain_text;

        for( let j = 0 ; messageRows.length > j ; j++){
          if(title === messageRows[j]){
            replayText += `\r\n${title}`;
          }
        }
      }

      //クイックリプライの項目を作成
      for(let i =0 ; workData.length  > i ; i++){

        const title = workData[i].properties['タイトル'].title[0].plain_text;

        let addFlg = true;

        for( let j = 0 ; messageRows.length > j ; j++){
          if(title === messageRows[j]){
            addFlg = false;
            break ;
          }
        }

        if( addFlg ){
          const additems = {
              "type": "action",
              "action": {
                "type": "message",
                "label": title,
                "text": `${replayText}\r\n${title}`
              }
            };

          items.push(additems);



          //TODO:とりあえず先頭から作業順なので後半のものは表示しない
          if(items.length === 13){
            break;
          }

        }
      }

      //LINEにカルーセルテンプレートにて複数サンプル情報を返すリクエストを作成
      payload = {
        replyToken: replyToken,
        messages: [
          {
              "type": "text",
              "text": "項目",
              "quickReply": {
                "items": items
              }
            }]
      };

      return payload;
}

//起動時処理
function startAction(replyToken){
  
  // 作業一覧情報のデータを取得（表示フラグ付きで絞り込み）
  var query = {
    "filter": {
      "property": "表示",
      "checkbox": {
        "equals": true
      }
    }
  };

    //作業一覧情報のデータを取得
  var workData = getNotionData(
    NOTHION_API_TOKEIN, // token
    NOTION_WORKLIST_DB_ID,               // DB ID（リスト一覧）
    query
  );

      let columns = [];

      for(let i =0 ; workData.length  > i ; i++){
        const addcolumn = {
                thumbnailImageUrl: 'https://example.com/image1.jpg',
                title:workData[i].properties['タイトル'].title[0].plain_text,
                text: 'テスト',
                actions: [
                  {
                    type: 'message',
                    label: '開始',
                    text: `selectTitle:${workData[i].properties['番号'].rich_text[0].plain_text}`
                  }
                ]
              };

        columns.push(addcolumn);
      }

      //LINEにカルーセルテンプレートにて複数サンプル情報を返すリクエストを作成
      payload = {
        replyToken: replyToken,
        messages: [{
          type: 'template',
          altText: 'カルーセルテンプレート',
          template: {
            type: 'carousel',
            columns: columns
          }
        }]
      };

      return payload;
}

function testDoPost() {
  // テスト用のイベントデータを作成 
  var testEvent = {
    "type": "message",
    "replyToken": "testReplyToken",
    "message": {
      "type": "text",
      "text": "selectTitle:2"
    }
  };  
  // テスト用のeオブジェクトを作成
  var testE = {
    postData: {
      contents: JSON.stringify({
        events: [testEvent]
      })
    }
  }
  // doPost関数を呼び出す
  var result = doPost(testE);
  // 結果をログに出力
  Logger.log(result);
  // 結果を確認
  if (result.getContent() === JSON.stringify({status: 'success'})) {
    Logger.log("doPost function executed successfully.");
  } else {
    Logger.log("doPost function failed.");
  }
}

