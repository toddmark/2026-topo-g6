<template>
  <div class="scatterChart-container">
    <div class="chart-wrapper">
      <div class="chart-title">
        <div class="icon-item">
          <div class="icon-item-icon">
            <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE4OTcwKSIgc3Ryb2tlPSIjNTVBNzRDIi8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTg5NzApIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xODk3MCIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xODk3MCIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE4OTcwIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiM3MkVFNjUiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjNERCNjQyIi8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg==" alt="">
          </div>
          <span class="icon-item-text">在线</span>
        </div>
        <div class="icon-item">
          <div class="icon-item-icon">
            <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE5MDIxKSIgc3Ryb2tlPSIjQzYyNTI1Ii8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTkwMjEpIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xOTAyMSIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xOTAyMSIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE5MDIxIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiNGRjY3NjciLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRDIzNTM1Ii8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg==" alt="">
          </div>
          <span class="icon-item-text">离线</span>
        </div>
        <div class="icon-item">
          <div class="icon-item-icon">
            <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE5NDMyKSIgc3Ryb2tlPSIjOTQ5NDk0Ii8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTk0MzIpIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xOTQzMiIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xOTQzMiIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE5NDMyIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiNFRkVGRUYiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjOUY5RjlGIi8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg==" alt="">
          </div>
          <span class="icon-item-text">未知</span>
        </div>
      </div>
      <div ref="chart" style="width: 100%; flex: 1;"></div>
    </div>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';

   export default {
    name: 'scatterChart',
    props: {
      settingData: {
        type: Object
      }
    },
    data() {
      return {
        myChart: null,
        form: null,
        options: null,
        colNum: 32,
        rowNum: 11,
        zoomRadio: 1,
        timer: null
      }
    },
    mounted() {
      this.init()
      window.addEventListener('resize', this.resize)
    },
    methods: {
      getContinueData(n) {
        const ret = []
        for(let i = 0; i < n; i++) {
          ret.push(i)
        }
        return ret
      },
      init() {
        this.form = [
          {
              "updatedBy": "admin",
              "createdBy": "admin",
              "metaClass": "IP",
              "identity": "69a17b08-e9e5-42d4-8bc1-4fdfb6145d14",
              "ip": "1.1.1.1",
              "createdTime": 1686622251000,
              "id": 1
          },
          {
              "updatedBy": "admin",
              "createdBy": "admin",
              "metaClass": "IP",
              "identity": "0894a9ed-d20f-4b59-9c7b-de1ef21e49f5",
              "ip": "1.1.1.2",
              "createdTime": 1686622258000,
              "id": 2
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "bfeaffa4-86b3-475a-93c4-aa815d8709ae",
              "ip": "1.1.1.3",
              "createdTime": 1687174699000,
              "id": 3
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "055b5beb-a128-43b4-96f2-f4774f9e3c63",
              "ip": "1.1.1.4",
              "createdTime": 1687174706000,
              "id": 4
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "23af03d5-7967-48a6-b23a-8e008c9be0ff",
              "ip": "1.1.1.5",
              "createdTime": 1687174709000,
              "id": 5
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "cd3fd704-b226-44f0-9926-98c2a96816c6",
              "ip": "1.1.1.6",
              "createdTime": 1687174712000,
              "id": 6
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "f976d868-88df-49e2-bb5e-094ab9c55f37",
              "ip": "1.1.1.7",
              "createdTime": 1687174717000,
              "id": 7
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "aa862034-f274-46ad-8a33-ef9b1d3fc48b",
              "ip": "1.1.1.8",
              "createdTime": 1687174720000,
              "id": 8
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "58ed7f3d-ffb5-4b9d-9adf-afec2548935d",
              "ip": "1.1.1.9",
              "createdTime": 1687174724000,
              "id": 9
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "8e382b6f-d9a3-4b7e-815a-96eaa65cfae2",
              "ip": "1.1.1.10",
              "createdTime": 1687174729000,
              "id": 10
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "fc040baf-e628-4977-8b14-193397fc41a6",
              "ip": "1.1.1.11",
              "createdTime": 1687174733000,
              "id": 11
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "1a204563-39fb-4ca2-bf64-6d43e7a51abb",
              "ip": "1.1.1.12",
              "createdTime": 1687174736000,
              "id": 12
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "20f57a30-7bf1-4d12-b368-aa9283939572",
              "ip": "1.1.1.13",
              "createdTime": 1687174739000,
              "id": 13
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "5ae4f498-dd5a-4789-a5b4-5d518424595a",
              "ip": "1.1.1.20",
              "createdTime": 1687223690000,
              "id": 14
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "3c60d6eb-08b2-4178-b8ef-76215f98e5c1",
              "ip": "1.1.1.21",
              "createdTime": 1687223697000,
              "id": 15
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "d9e58c5c-c105-4e80-9bf5-159ea1c1c846",
              "ip": "1.1.1.22",
              "createdTime": 1687223701000,
              "id": 16
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "75c2c75b-208f-4d4c-b692-83b3ac992d5a",
              "ip": "1.1.1.23",
              "createdTime": 1687223704000,
              "id": 17
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "76478449-de34-44de-b2e2-2a262a6b8a0d",
              "ip": "1.1.1.24",
              "createdTime": 1687223707000,
              "id": 18
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "bbd13092-4787-4a4f-bfdb-5154fd202a3c",
              "ip": "1.1.1.25",
              "createdTime": 1687223710000,
              "id": 19
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "3d4f77ba-2a57-4076-9235-c37216d51a66",
              "ip": "1.1.1.26",
              "createdTime": 1687223714000,
              "id": 20
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "db585b2e-256a-4946-b937-56716682ab48",
              "ip": "1.1.1.27",
              "createdTime": 1687223717000,
              "id": 21
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "133004da-6b82-43a6-8985-ba7c853538de",
              "ip": "1.1.1.28",
              "createdTime": 1687223721000,
              "id": 22
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "74b77504-e358-4b89-8684-fc6d32e0b22b",
              "ip": "1.1.1.29",
              "createdTime": 1687223725000,
              "id": 23
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "81c48a02-270c-4699-b20d-c08b79ec21d2",
              "ip": "1.1.1.30",
              "createdTime": 1687223729000,
              "id": 24
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "36717c7a-d711-429b-9819-6e2b88c37b8e",
              "ip": "1.1.1.31",
              "createdTime": 1687223733000,
              "id": 25
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "0e6ab7ed-6ab2-49d2-b45d-211a2a46c5da",
              "ip": "1.1.1.32",
              "createdTime": 1687223737000,
              "id": 26
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "39605f29-77f3-4c84-b332-042a192d3414",
              "ip": "1.1.1.33",
              "createdTime": 1687223740000,
              "id": 27
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "c3781ef6-aa8c-41e7-bf11-325dc9cc242f",
              "ip": "1.1.1.34",
              "createdTime": 1687223745000,
              "id": 28
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "2a7aa19c-b626-42f9-a02d-ff42fc528cc5",
              "ip": "1.1.1.35",
              "createdTime": 1687223748000,
              "id": 29
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "784f608c-0c0f-4cec-b297-c18b13012adf",
              "ip": "1.1.1.36",
              "createdTime": 1687223750000,
              "id": 30
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "21294430-16aa-4146-ba00-fbad54e78dc8",
              "ip": "1.1.1.37",
              "createdTime": 1687223754000,
              "id": 31
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "b7bd7052-b42e-4d61-ad3c-3efbe14aafad",
              "ip": "1.1.1.38",
              "createdTime": 1687223757000,
              "id": 32
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "4b25d22f-a509-44cb-88ec-8208db25fb18",
              "ip": "1.1.1.39",
              "createdTime": 1687223761000,
              "id": 33
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "49ab6466-1d49-48c5-a5dd-b0799c570439",
              "ip": "1.1.1.40",
              "createdTime": 1687223766000,
              "id": 34
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "31812d5d-b61f-487c-bd6c-6ae5920cc301",
              "ip": "1.1.1.41",
              "createdTime": 1687223770000,
              "id": 35
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "d16e942f-0953-4eb0-9ce3-473754261621",
              "ip": "1.1.1.42",
              "createdTime": 1687223773000,
              "id": 36
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "cb5a20ed-2873-40d6-9e8a-7e0aaf8c1709",
              "ip": "1.1.1.43",
              "createdTime": 1687223776000,
              "id": 37
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "c90424c3-feed-4bb9-87e3-bfccab471852",
              "ip": "1.1.1.44",
              "createdTime": 1687223779000,
              "id": 38
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "f1a348d3-7851-469b-9a01-b31515c1442a",
              "ip": "1.1.1.45",
              "createdTime": 1687223783000,
              "id": 39
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "2d864ae4-fe98-45f4-83ef-e19fffe7d6df",
              "ip": "1.1.1.46",
              "createdTime": 1687223787000,
              "id": 40
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "dcf47ea4-890d-4c99-938a-728049c27b2c",
              "ip": "1.1.1.47",
              "createdTime": 1687223790000,
              "id": 41
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "7a8edb78-5db8-481f-b376-16f85272127e",
              "ip": "1.1.1.48",
              "createdTime": 1687223794000,
              "id": 42
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "eedcf60c-5fbe-4d3e-93a2-3357af73ab8e",
              "ip": "1.1.1.48",
              "createdTime": 1687223795000,
              "id": 43
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "482f31d1-9f01-4095-883e-b06da37743d1",
              "ip": "1.1.1.48",
              "createdTime": 1687223796000,
              "id": 44
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "0fab4793-bd42-4d99-94b7-241674cd172b",
              "ip": "1.1.1.48",
              "createdTime": 1687223796000,
              "id": 45
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "a2575c68-5360-49b7-a024-7bee6983ef2e",
              "ip": "1.1.1.48",
              "createdTime": 1687223796000,
              "id": 46
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "17acd8d4-d0f3-469e-a370-1b329a54c233",
              "ip": "1.1.1.48",
              "createdTime": 1687223796000,
              "id": 47
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "2262dd72-5629-4c50-940e-27a8c8a5392b",
              "ip": "1.1.1.48",
              "createdTime": 1687223796000,
              "id": 48
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "27c470ff-60d9-43da-ac44-cdcec219d862",
              "ip": "1.1.1.48",
              "createdTime": 1687223797000,
              "id": 49
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "bf607d54-8b8d-4a6d-a5f1-b6eacbe41bac",
              "ip": "1.1.1.48",
              "createdTime": 1687223797000,
              "id": 50
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "f6ab78ac-5410-4cb0-8cd0-f0784fcae3df",
              "ip": "1.1.1.48",
              "createdTime": 1687223797000,
              "id": 51
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "6cbd15e8-2a4f-498d-86e4-bab705eeaef1",
              "ip": "1.1.1.49",
              "createdTime": 1687223852000,
              "id": 52
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "f60e4c99-7176-4047-8a6a-0d5ae67507a2",
              "ip": "1.1.1.49",
              "createdTime": 1687223852000,
              "id": 53
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "d5607695-ebc1-4882-9b47-58bef287b7d7",
              "ip": "1.1.1.49",
              "createdTime": 1687223852000,
              "id": 54
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "c051e6b8-9629-44b5-b085-be7258fa1493",
              "ip": "1.1.1.49",
              "createdTime": 1687223852000,
              "id": 55
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "81d391f4-0953-42cb-8cad-7c349f9f264a",
              "ip": "1.1.1.49",
              "createdTime": 1687223853000,
              "id": 56
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "fed08136-63f6-4cdc-beed-3a5eb3668599",
              "ip": "1.1.1.50",
              "createdTime": 1687223857000,
              "id": 57
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "78170df7-7755-48f8-959a-64aac41ec19a",
              "ip": "1.1.1.50",
              "createdTime": 1687223857000,
              "id": 58
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "fef4b92a-7d96-4733-98f3-c1fc076cfde0",
              "ip": "1.1.1.50",
              "createdTime": 1687223857000,
              "id": 59
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "34a565f8-37d8-4bbc-8259-1c97d48f628e",
              "ip": "1.1.1.50",
              "createdTime": 1687223857000,
              "id": 60
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "b65009b8-e438-4b32-a940-0e1e0b66a7ed",
              "ip": "1.1.1.50",
              "createdTime": 1687223858000,
              "id": 61
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "0a82f264-5bd7-4375-871b-e1d1308d7d46",
              "ip": "1.1.1.50",
              "createdTime": 1687223858000,
              "id": 62
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "defc0c74-0c79-4852-91a0-3eb285e0f576",
              "ip": "1.1.1.50",
              "createdTime": 1687223858000,
              "id": 63
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "4ff892d5-a56d-4919-a48d-8b738d7ae157",
              "ip": "1.1.1.50",
              "createdTime": 1687223858000,
              "id": 64
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "d2c279f8-063a-4ad9-96f0-09e48cee1bc2",
              "ip": "1.1.1.50",
              "createdTime": 1687223858000,
              "id": 65
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "dda0405b-bf56-4396-994e-044c354c3a09",
              "ip": "1.1.1.50",
              "createdTime": 1687223859000,
              "id": 66
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "bf667845-1108-44e2-ae62-8e9b99ed6a92",
              "ip": "1.1.1.50",
              "createdTime": 1687223859000,
              "id": 67
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "13fc7aa2-45e1-4da7-bbcc-bc05f1cbdfe0",
              "ip": "1.1.1.50",
              "createdTime": 1687223859000,
              "id": 68
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "16636e18-8c84-4127-87fa-52e22020ff67",
              "ip": "1.1.1.50",
              "createdTime": 1687223859000,
              "id": 69
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "181d74d9-4396-4337-99af-cb6205870922",
              "ip": "1.1.1.50",
              "createdTime": 1687223859000,
              "id": 70
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "000b0ff4-ca6f-4e4b-96d2-52e77d924092",
              "ip": "1.1.1.50",
              "createdTime": 1687223859000,
              "id": 71
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "182a06be-1c6d-4759-950b-1a1ed737259c",
              "ip": "1.1.1.50",
              "createdTime": 1687223860000,
              "id": 72
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "339845e1-3349-4dff-b06b-47d305475ff4",
              "ip": "1.1.1.50",
              "createdTime": 1687223860000,
              "id": 73
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "ef4faaa7-b5a0-4d87-a688-e4ed94b165c4",
              "ip": "1.1.1.50",
              "createdTime": 1687223860000,
              "id": 74
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "a828c42c-a9c3-47f4-8d52-c0b8b73a5e55",
              "ip": "1.1.1.50",
              "createdTime": 1687223860000,
              "id": 75
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "b9ea95df-1d1d-4da7-8461-0169f388bd2b",
              "ip": "1.1.1.50",
              "createdTime": 1687223860000,
              "id": 76
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "3ac27702-6816-4e10-8603-980dcefb813c",
              "ip": "1.1.1.50",
              "createdTime": 1687223861000,
              "id": 77
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "6573d38d-99fc-4bad-9bdd-6ede4d3d4412",
              "ip": "1.1.1.50",
              "createdTime": 1687223861000,
              "id": 78
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "1ef8cd92-14c4-4060-91f8-6451fe4ccbea",
              "ip": "1.1.1.50",
              "createdTime": 1687223861000,
              "id": 79
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "c0d5871a-baf1-45fa-85bb-e915cbbd6a71",
              "ip": "1.1.1.50",
              "createdTime": 1687223861000,
              "id": 80
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "550bea45-d630-49ce-a9ed-56acdab920eb",
              "ip": "1.1.1.50",
              "createdTime": 1687223861000,
              "id": 81
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "3dd87fd5-8d21-4893-8c53-9ec7cc3b0a11",
              "ip": "1.1.1.50",
              "createdTime": 1687223862000,
              "id": 82
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "aa766d6e-2894-47d3-8c1a-93963c0e2820",
              "ip": "1.1.1.50",
              "createdTime": 1687223862000,
              "id": 83
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "3f92de86-035b-4c35-bb0c-b81cb63c3379",
              "ip": "1.1.1.50",
              "createdTime": 1687223862000,
              "id": 84
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "2610ab4b-97dd-4a72-889e-283c99344948",
              "ip": "1.1.1.50",
              "createdTime": 1687223862000,
              "id": 85
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "56d2d5de-cbd2-461a-982f-7c01726eb908",
              "ip": "1.1.1.50",
              "createdTime": 1687223862000,
              "id": 86
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "2e149a57-b4b2-4822-9296-e95c2ccab138",
              "ip": "1.1.1.50",
              "createdTime": 1687223862000,
              "id": 87
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "ef92bdf7-aa73-4c7f-a6c3-bb9ed5ad3f7c",
              "ip": "1.1.1.50",
              "createdTime": 1687223863000,
              "id": 88
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "e1447a01-49e2-4194-8a40-8bb059fc995a",
              "ip": "1.1.1.50",
              "createdTime": 1687223863000,
              "id": 89
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "5aff3740-85cd-4d2a-8773-af10e122ca92",
              "ip": "1.1.1.50",
              "createdTime": 1687223863000,
              "id": 90
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "2484bd04-c7c7-4f98-b6ec-85d39758afc6",
              "ip": "1.1.1.50",
              "createdTime": 1687223863000,
              "id": 91
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "93edc374-24cb-4560-8da5-7370d579d858",
              "ip": "1.1.1.50",
              "createdTime": 1687223863000,
              "id": 92
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "b978b247-2524-42e2-8c32-b3b0a7545187",
              "ip": "1.1.1.50",
              "createdTime": 1687223864000,
              "id": 93
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "6bbd1fbf-bc40-4b3c-8dd3-4d6dc9a3694c",
              "ip": "1.1.1.50",
              "createdTime": 1687223864000,
              "id": 94
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "0a7b1de2-2554-4e55-98c9-1fe30341d854",
              "ip": "1.1.1.50",
              "createdTime": 1687223864000,
              "id": 95
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "7ff85c07-a057-4553-adc3-ba457b03c627",
              "ip": "1.1.1.60",
              "createdTime": 1687223871000,
              "id": 96
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "4475a4e4-ea01-4606-b49c-8d9c6001bdb7",
              "ip": "1.1.1.60",
              "createdTime": 1687223871000,
              "id": 97
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "16eda00e-480d-4a22-a807-bb662d32943b",
              "ip": "1.1.1.60",
              "createdTime": 1687223871000,
              "id": 98
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "f6635331-d6ef-49e3-95c0-987ac719052f",
              "ip": "1.1.1.60",
              "createdTime": 1687223871000,
              "id": 99
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "548856cc-941e-485d-951c-d45a7b81ade3",
              "ip": "1.1.1.60",
              "createdTime": 1687223872000,
              "id": 100
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "e6dc0546-1f90-40f2-a0be-476d6bd55091",
              "ip": "1.1.1.60",
              "createdTime": 1687223872000,
              "id": 101
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "6623c108-87cc-4c37-b2cb-28bbfa032b31",
              "ip": "1.1.1.60",
              "createdTime": 1687223872000,
              "id": 102
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "2cccb06b-9ad7-4f07-a5e8-fe61973b2073",
              "ip": "1.1.1.60",
              "createdTime": 1687223872000,
              "id": 103
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "cb921f63-a9ff-44de-9aa8-230237ef803c",
              "ip": "1.1.1.60",
              "createdTime": 1687223872000,
              "id": 104
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "7275f6ad-2fa6-47ec-a346-2913b426caef",
              "ip": "1.1.1.60",
              "createdTime": 1687223873000,
              "id": 105
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "58bcd4d2-42e7-441e-8c30-95e783c0b675",
              "ip": "1.1.1.60",
              "createdTime": 1687223873000,
              "id": 106
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "8a40d44b-3d07-4592-80fa-88b1e182d5a0",
              "ip": "1.1.1.60",
              "createdTime": 1687223873000,
              "id": 107
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "6481b2d1-175a-4ce5-9de4-ed512b3c35f4",
              "ip": "1.1.1.60",
              "createdTime": 1687223873000,
              "id": 108
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "fe21278a-a14a-405a-9bc6-4b009cf81541",
              "ip": "1.1.1.60",
              "createdTime": 1687223873000,
              "id": 109
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "d724b7f0-bbb1-4db1-85eb-00e63d27dd72",
              "ip": "1.1.1.60",
              "createdTime": 1687223873000,
              "id": 110
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "cf9c258f-4df1-46b0-9a39-51833ee62d87",
              "ip": "1.1.1.60",
              "createdTime": 1687223874000,
              "id": 111
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "c8f728f3-3f11-4f97-9634-33a363cfd0e2",
              "ip": "1.1.1.60",
              "createdTime": 1687223874000,
              "id": 112
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "8287bf1b-aaaf-4566-99a4-ae438b9c9724",
              "ip": "1.1.1.70",
              "createdTime": 1687223912000,
              "id": 113
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "cb021a4b-bf0a-47b8-9c04-9b74bfb910a4",
              "ip": "1.1.1.70",
              "createdTime": 1687223913000,
              "id": 114
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "62bd6677-ffe6-4956-a8c7-1a74b705537b",
              "ip": "1.1.1.70",
              "createdTime": 1687223913000,
              "id": 115
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "00a6358e-b54b-4bc2-b6d4-6da4be942c2d",
              "ip": "1.1.1.70",
              "createdTime": 1687223913000,
              "id": 116
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "b180a10b-7581-4456-a8a6-5eafda67bd89",
              "ip": "1.1.1.70",
              "createdTime": 1687223913000,
              "id": 117
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "8ffba7a8-51a8-4646-bd13-f6bfc41540c5",
              "ip": "1.1.1.70",
              "createdTime": 1687223913000,
              "id": 118
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "9b9929cb-420d-4854-a0d4-ee406908d170",
              "ip": "1.1.1.70",
              "createdTime": 1687223913000,
              "id": 119
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "678bb469-9380-4e96-bbe4-2ec550712279",
              "ip": "1.1.1.70",
              "createdTime": 1687223914000,
              "id": 120
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "d42c648d-bb38-4871-896f-1e958dc73232",
              "ip": "1.1.1.70",
              "createdTime": 1687223914000,
              "id": 121
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "fa6d8e3f-5450-4e5f-b87a-3dc154b3661c",
              "ip": "1.1.1.70",
              "createdTime": 1687223914000,
              "id": 122
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "2cc919ed-d613-4d41-96b1-83f00fa0eef2",
              "ip": "1.1.1.70",
              "createdTime": 1687223914000,
              "id": 123
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "aef814e5-6a09-41b1-99ef-f2790a462604",
              "ip": "1.1.1.70",
              "createdTime": 1687223914000,
              "id": 124
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "da7df948-39f0-4a7c-986d-8e68942b39bd",
              "ip": "1.1.1.70",
              "createdTime": 1687223914000,
              "id": 125
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "5c2cc152-d91d-4dfd-bfe3-8f32a52c80db",
              "ip": "1.1.1.70",
              "createdTime": 1687223915000,
              "id": 126
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "bd809494-a3bb-4eaa-bc88-31ec082352d2",
              "ip": "1.1.1.70",
              "createdTime": 1687223915000,
              "id": 127
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "5d1166fe-9d33-49a8-824e-69e22ac0e064",
              "ip": "1.1.1.70",
              "createdTime": 1687223915000,
              "id": 128
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "cfc901ea-db75-4ee9-8a50-1bf99c1cf94c",
              "ip": "1.1.1.70",
              "createdTime": 1687223915000,
              "id": 129
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "8eda170f-948b-4a95-88a6-948cb4455bc7",
              "ip": "1.1.1.70",
              "createdTime": 1687223915000,
              "id": 130
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "a2f28959-b366-4347-a75d-5c8c8cc1e2d0",
              "ip": "1.1.1.70",
              "createdTime": 1687223916000,
              "id": 131
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "3d39571f-348d-4957-911a-2b2b37bbf2f7",
              "ip": "1.1.1.70",
              "createdTime": 1687223916000,
              "id": 132
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "fcbb12d7-d40e-4a02-9b7a-d8489229961f",
              "ip": "1.1.1.80",
              "createdTime": 1687223920000,
              "id": 133
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "fc810ded-e354-4b4c-8633-5dbcf48c3645",
              "ip": "1.1.1.80",
              "createdTime": 1687223920000,
              "id": 134
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "9e11558a-46c8-4022-85c7-39166f3e9e25",
              "ip": "1.1.1.80",
              "createdTime": 1687223920000,
              "id": 135
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "6d945bbf-7e6d-4892-8d85-d8d8ca783d83",
              "ip": "1.1.1.80",
              "createdTime": 1687223920000,
              "id": 136
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "142f20ee-90d4-4252-911a-eaaddcb821bb",
              "ip": "1.1.1.80",
              "createdTime": 1687223920000,
              "id": 137
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "d269c136-2a6d-43cb-b9f3-7ce45ada1f4b",
              "ip": "1.1.1.80",
              "createdTime": 1687223921000,
              "id": 138
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "a8e23ae1-0726-48c8-a0e8-62b2a6e90405",
              "ip": "1.1.1.80",
              "createdTime": 1687223921000,
              "id": 139
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "93eae180-bcd7-4282-ada0-b9f4a1442539",
              "ip": "1.1.1.80",
              "createdTime": 1687223921000,
              "id": 140
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "b11bb38e-ac3c-445e-997b-86984bf56e6a",
              "ip": "1.1.1.80",
              "createdTime": 1687223921000,
              "id": 141
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "afbf6228-29c5-4dfe-a607-b9ff0010c412",
              "ip": "1.1.1.80",
              "createdTime": 1687223921000,
              "id": 142
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "1a8d677f-f805-4d0e-98c0-552242d14790",
              "ip": "1.1.1.80",
              "createdTime": 1687223922000,
              "id": 143
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "237d890a-9817-4eee-a1a9-398d31dbef4b",
              "ip": "1.1.1.80",
              "createdTime": 1687223922000,
              "id": 144
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "76fc3711-699b-4584-b3ad-951d8f8eee88",
              "ip": "1.1.1.80",
              "createdTime": 1687223922000,
              "id": 145
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "f78d040f-a51f-48f4-964f-b0e321b70ff9",
              "ip": "1.1.1.80",
              "createdTime": 1687223922000,
              "id": 146
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "43b66a96-d5e8-4e7c-bd7f-8abb03275a27",
              "ip": "1.1.1.80",
              "createdTime": 1687223922000,
              "id": 147
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "b522f71e-a3a6-455a-b160-19c88656b6d8",
              "ip": "1.1.1.80",
              "createdTime": 1687223923000,
              "id": 148
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "279712da-4ab4-4a88-9aec-34989bd62d01",
              "ip": "1.1.1.90",
              "createdTime": 1687224751000,
              "id": 149
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "65118285-7db4-4227-8ed5-ca127d07193b",
              "ip": "1.1.1.90",
              "createdTime": 1687224753000,
              "id": 150
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "d29b5171-702a-4009-bce0-5ef032f21834",
              "ip": "1.1.1.90",
              "createdTime": 1687224754000,
              "id": 151
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "458aff3c-13d8-4bb1-bbf7-f71aed004eb2",
              "ip": "1.1.1.90",
              "createdTime": 1687224754000,
              "id": 152
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "bfc83dcb-3695-474f-8e3f-ce397b6adff4",
              "ip": "1.1.1.90",
              "createdTime": 1687224754000,
              "id": 153
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "3aac064a-9f90-4cd9-8699-b06c2c733078",
              "ip": "1.1.1.90",
              "createdTime": 1687224754000,
              "id": 154
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "9f23da34-99e6-486b-b532-1a8c213eccb3",
              "ip": "1.1.1.90",
              "createdTime": 1687224754000,
              "id": 155
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "87408306-b6ea-4ed6-85ed-0d311cf633d0",
              "ip": "1.1.1.90",
              "createdTime": 1687224754000,
              "id": 156
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "95d5363f-e347-4b11-825f-9618c9405193",
              "ip": "1.1.1.90",
              "createdTime": 1687224755000,
              "id": 157
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "2340aa28-1287-4ad7-8edd-e008911dfcc7",
              "ip": "1.1.1.90",
              "createdTime": 1687224755000,
              "id": 158
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "46ca46e2-ac20-4f86-b9df-efc59aba9612",
              "ip": "1.1.1.100",
              "createdTime": 1687224760000,
              "id": 159
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "dc1c4a33-08a3-4078-ab83-763a3f8d4576",
              "ip": "1.1.1.100",
              "createdTime": 1687224760000,
              "id": 160
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "866b126d-54cd-4f92-b4bb-199275371057",
              "ip": "1.1.1.100",
              "createdTime": 1687224760000,
              "id": 161
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "74767987-e23b-4a70-b1b3-dc1f9406ba91",
              "ip": "1.1.1.100",
              "createdTime": 1687224761000,
              "id": 162
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "674fe940-dcef-4c72-ad6c-d341bb0b8e52",
              "ip": "1.1.1.100",
              "createdTime": 1687224761000,
              "id": 163
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "42ce13ef-a7fe-40a3-8ed6-fa74d19eb69d",
              "ip": "1.1.1.100",
              "createdTime": 1687224761000,
              "id": 164
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "28c9e10b-a591-4d86-aa48-9a36b9144b84",
              "ip": "1.1.1.100",
              "createdTime": 1687224761000,
              "id": 165
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "dbdf8063-5c8c-4692-b6d7-ee776df29c11",
              "ip": "1.1.1.100",
              "createdTime": 1687224761000,
              "id": 166
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "48e658e8-1f4d-48a3-8803-20ba020833a3",
              "ip": "1.1.1.100",
              "createdTime": 1687224762000,
              "id": 167
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "eae98d16-e323-490f-bbc7-7438a991be24",
              "ip": "1.1.1.100",
              "createdTime": 1687224762000,
              "id": 168
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "729911ae-88d8-4895-a49c-50d0dc7a64a1",
              "ip": "1.1.1.100",
              "createdTime": 1687224762000,
              "id": 169
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "96776ba3-005e-41d5-8674-186c631d4357",
              "ip": "1.1.1.100",
              "createdTime": 1687224762000,
              "id": 170
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "d6311d01-8ef1-4c95-a02f-8b80a6f85cd9",
              "ip": "1.1.1.100",
              "createdTime": 1687224763000,
              "id": 171
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "bb58b12e-3db8-4d3e-b016-b7a3e39c119c",
              "ip": "1.1.1.100",
              "createdTime": 1687224763000,
              "id": 172
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "c13b578f-5774-4125-8a94-e234931e9f72",
              "ip": "1.1.1.100",
              "createdTime": 1687224763000,
              "id": 173
          },
          {
              "updatedBy": "abcde",
              "createdBy": "abcde",
              "metaClass": "IP",
              "identity": "35f7f418-9ac6-4204-93e6-fd1a48ce6516",
              "ip": "1.1.1.100",
              "createdTime": 1687224763000,
              "id": 174
          }
        ]
        if(Math.ceil(this.form.length / this.colNum) > this.rowNum) {
          this.rowNum = Math.ceil(this.form.length / this.colNum)
        }
        this.initChart()
      },
      initChart() {
        const chartWidth = this.$refs.chart.offsetWidth
        this.zoomRadio = (chartWidth - 50) / 640 // 640px 是设计稿32格时，散点图的宽度
        this.colNum = Math.floor(32 * this.zoomRadio)
        this.rowNum = Math.floor(11 * this.zoomRadio)
        this.myChart = echarts.init(this.$refs.chart)
        this.options = {
          toolbox: {
            show: false
          },
          legend: {
            show: false,
          },
          tooltip: {
            trigger: 'item',
            axisPointer: {
              type: 'none'
            },
            formatter: () => {
              return undefined
            }
          },
          grid: {
            top: 4,
            left: 0,
            right: 20,
            bottom: 20,
            containLabel: true
          },
          dataZoom: {
            type: 'inside',
            yAxisIndex: [0],
            xAxisIndex: [0],
          },
          axisPointer: {
            show: true
          },
          xAxis: {
            show: false,
            data: this.getContinueData(this.colNum)
          },
          yAxis: {
            show: false,
            data: this.getContinueData(this.rowNum),
            inverse: true
          },
          series: {
            type: 'scatter',
            symbolSize: 16,
            emphasis: {
              scale: false,
            },
            data: this.form.map((item, index) => {
              let symbolIcon = ''
              if(index % 10 === 2) { // 模拟离线(红色)
                symbolIcon = 'image://data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE5MDIxKSIgc3Ryb2tlPSIjQzYyNTI1Ii8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTkwMjEpIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xOTAyMSIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xOTAyMSIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE5MDIxIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiNGRjY3NjciLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRDIzNTM1Ii8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg=='
              } else if(index % 10 === 6) { // 模拟未知(灰色)
                symbolIcon = 'image://data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE5NDMyKSIgc3Ryb2tlPSIjOTQ5NDk0Ii8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTk0MzIpIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xOTQzMiIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xOTQzMiIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE5NDMyIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiNFRkVGRUYiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjOUY5RjlGIi8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg=='
              } else { // 模拟在线(绿色)
                symbolIcon = 'image://data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE4OTcwKSIgc3Ryb2tlPSIjNTVBNzRDIi8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTg5NzApIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xODk3MCIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xODk3MCIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE4OTcwIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiM3MkVFNjUiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjNERCNjQyIi8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg=='
              }
              return {
                value: [index % this.colNum, Math.floor(index / this.colNum)],
                symbol: symbolIcon,
                tooltip: {
                  formatter: function() {
                    return 'IP：' + item.ip
                  }
                }
              }
            })
          }
        }
        this.myChart.setOption(this.options, true)
      },
      repaitChart() {
        const chartWidth = this.$refs.chart.offsetWidth
        this.zoomRadio = (chartWidth - 50) / 640 // 640px 是设计稿32格时，散点图的宽度
        this.colNum = Math.floor(32 * this.zoomRadio)
        this.rowNum = Math.floor(11 * this.zoomRadio)
        if(Math.ceil(this.form.length / this.colNum) > this.rowNum) {
          this.rowNum = Math.ceil(this.form.length / this.colNum)
        }
        this.options.xAxis.data = this.getContinueData(this.colNum)
        this.options.yAxis.data = this.getContinueData(this.rowNum)
        this.options.series.data = this.form.map((item, index) => {
          let symbolIcon = ''
          if(index % 10 === 2) { // 模拟离线(红色)
            symbolIcon = 'image://data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE5MDIxKSIgc3Ryb2tlPSIjQzYyNTI1Ii8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTkwMjEpIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xOTAyMSIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xOTAyMSIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE5MDIxIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiNGRjY3NjciLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRDIzNTM1Ii8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg=='
          } else if(index % 10 === 6) { // 模拟未知(灰色)
            symbolIcon = 'image://data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE5NDMyKSIgc3Ryb2tlPSIjOTQ5NDk0Ii8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTk0MzIpIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xOTQzMiIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xOTQzMiIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE5NDMyIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiNFRkVGRUYiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjOUY5RjlGIi8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg=='
          } else { // 模拟在线(绿色)
            symbolIcon = 'image://data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE4OTcwKSIgc3Ryb2tlPSIjNTVBNzRDIi8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTg5NzApIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xODk3MCIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xODk3MCIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE4OTcwIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiM3MkVFNjUiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjNERCNjQyIi8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg=='
          }
          return {
            value: [index % this.colNum, Math.floor(index / this.colNum)],
            symbol: symbolIcon,
            tooltip: {
              formatter: function() {
                return 'IP：' + item.ip
              }
            }
          }
        })
        this.myChart.setOption(this.options, true)
      },
      resize() {
        if (this.timer) clearTimeout(this.timer)
        // 如果已经执行过，不再执行
        const callNow = !this.timer;
        this.timer = setTimeout(() => {
          this.timer = null
          this.$nextTick(() => {
            this.myChart && this.repaitChart()
          })
        }, 200)
        if (callNow) {
          this.$nextTick(() => {
            this.myChart && this.repaitChart()
          })
        }
      }
    },
    beforeDestroy() {
      window.removeEventListener('resize', this.resize)
    }
  }
</script>

<style lang="scss" scoped>
  .scatterChart-container {
    width: 900px;
    height: 356px;
    margin: 0 auto;
    background: #fff;
    .chart-wrapper {
      display: flex;
      flex-direction: column;
      height: 100%;
      .chart-title {
        display: flex;
        justify-content: flex-end;
        padding-right: 25px;
        margin-top: 16px;
        .icon-item {
          height: 22px;
          margin-left: 16px;
          .icon-item-icon {
            display: inline-block;
            height: 22px;
            line-height: 22px;
            vertical-align: middle;
          }
          .icon-item-text {
            display: inline-block;
            font-size: 14px;
            height: 22px;
            line-height: 22px;
            color: #000000;
            > img {
              vertical-align: middle;
            }
          }
        }
      }
    }
  }
</style>