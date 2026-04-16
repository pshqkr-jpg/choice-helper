// MST0001.MST0001_R15
// Token: 0x0600009A RID: 154 RVA: 0x0001284C File Offset: 0x00010A4C
private void rjButton6_Click(object sender, EventArgs e)
{
	if (this.rjSpread2.RowCount == 0)
	{
		RjMsgBox.Show("无客户请求");
		return;
	}
	this.panelPop1.PairText("ENDMSG").Value = "";
	if (this.rjSpread2.GetText("VVICURL").Trim().IndexOf("www") == -1)
	{
		this.panelPop1.PairText("VVICURL").Value = this.rjSpread2.GetText("VVICURL").Trim();
		return;
	}
	string text = this.rjSpread2.GetText("VVICURL").Trim().Replace("\r", "")
		.Replace(" ", "") + "\n";
	if (text.Replace("\n", "") == "")
	{
		RjMsgBox.Show("请复制粘贴VVIC商品网址");
		return;
	}
	int num = text.IndexOf("\n");
	string text2 = text.Substring(0, num).Trim();
	text2 = this.VvicUrl + text2.Split(new string[] { "/item/", "?" }, StringSplitOptions.None)[1];
	this.panelPop1.PairText("VVICURL").Value = text2.Trim();
	try
	{
		WebClient webClient = new WebClient();
		webClient.Encoding = Encoding.UTF8;
		string text3 = text2.Split(new string[] { "/item/", "?" }, StringSplitOptions.None)[1];
		this.panelPop1.PairText("VVICURL").Value = this.VvicUrl + text3;
		string text4 = string.Concat(new string[]
		{
			this.ParseUrl,
			"?langtype=",
			RjLang.LangType,
			"&bdvcd=",
			this.panelPop1.PairHidden("BDVCD").Value,
			"&itemvid=",
			text3
		});
		string text5 = webClient.DownloadString(text4);
		this.panelPop1.PairText("ITEMVVIC").Value = VvicParse.SplitCenter(text5, "Item vvic:", "|").Trim();
		this.panelPop1.PairText("ITEMCD").Value = VvicParse.SplitCenter(text5, "Item code:", "|").Trim();
		this.panelPop1.PairText("ITEMNM").Value = VvicParse.SplitCenter(text5, "Item name:", "|").Trim();
		this.panelPop1.PairText("OP1NM").Value = VvicParse.SplitCenter(text5, "Color:", "|").Trim();
		this.panelPop1.PairText("OP2NM").Value = VvicParse.SplitCenter(text5, "Size:", "|").Trim();
		this.panelPop1.PairNumber("PURPRICE").Value = VvicParse.SplitCenter(text5, "Price:", "|").Trim();
		this.panelPop1.PairText("SUPPNM").Value = VvicParse.SplitCenter(text5, "Supp name:", "|").Trim();
		this.panelPop1.PairText("SUPPITEMCD").Value = VvicParse.SplitCenter(text5, "Item no:", "|").Trim();
		try
		{
			Stream responseStream = WebRequest.Create(VvicParse.SplitCenter(text5, "Image list:", "|").Trim().Split(new string[] { "\r\n" }, StringSplitOptions.RemoveEmptyEntries)[0]).GetResponse().GetResponseStream();
			this.pictureBox3.Image = Image.FromStream(responseStream);
		}
		catch
		{
			this.pictureBox3.Image = null;
		}
		string text6 = VvicParse.SplitCenter(text5, "Item state:", "|").Trim();
		this.panelPop1.PairText("ITEMSTT").Value = text6;
		this.panelPop1.PairText("ENDMSG").Value = "";
		this.panelPop1.PairText("ENDMSG").Focus();
		SqlProc sqlProc = new SqlProc(base.ProcName, "ITEM_CHK");
		sqlProc.AddParam("ITEMCD", this.panelPop1.PairText("ITEMCD").Value);
		sqlProc.AddParam("VIPCD", this.rjSpread2.GetText("VIPCD").ToString());
		sqlProc.AddParam("BDVCD", this.panelPop1.PairHidden("BDVCD").Value);
		sqlProc.AddParam("SUPPNMABB", VvicParse.SplitCenter(text5, "Supp flag:", "|").Trim());
		sqlProc.Call(this);
		if (sqlProc.IsError)
		{
			RjMsgBox.Show(sqlProc.ErrMsg);
		}
		else
		{
			this.panelPop1.PairHidden("SUPPNMABB").Value = VvicParse.SplitCenter(text5, "Supp flag:", "|").Trim();
			this.panelPop1.PairHidden("VIPCD").Value = this.rjSpread2.GetText("VIPCD");
			this.panelPop2.PairCombo("CHK01FLAG").Value = sqlProc.GetText("CHK01FLAG");
			this.panelPop1.PairText("ITEMSTT").Value = sqlProc.GetText("ITEMSTT");
			for (int i = 0; i < 10; i++)
			{
				string text7 = "CHK" + (i + 1).ToString("00");
				string text8 = sqlProc.GetText(text7 + "NM");
				if (text8.IndexOf("%") > -1)
				{
					text8 = text8.Substring(0, text8.IndexOf("%")).Trim();
				}
				this.panelPop1.PairCheck(text7 + "YN").CheckText = text8;
				if (text8.Trim() == "")
				{
					this.panelPop1.PairCheck(text7 + "YN").Visible = false;
					this.panelPop2.PairCheck(text7 + "YN").Value = "N";
				}
				else
				{
					this.panelPop1.PairCheck(text7 + "YN").Visible = true;
					this.panelPop2.PairCheck(text7 + "YN").Value = sqlProc.GetText(text7 + "YN");
				}
			}
			this.rjSpread_VIPITEM.DataBinding(sqlProc.Tables[1]);
			try
			{
				string text9 = "https://choice-helper.pshqkr.workers.dev/resolve";
				string text10 = VvicParse.SplitCenter(text5, "Item name:", "|").Trim().Replace("\\", "\\\\")
					.Replace("\"", "\\\"");
				string text11 = (VvicParse.SplitCenter(text5, "Color:", "|").Trim() + ", " + VvicParse.SplitCenter(text5, "Size:", "|").Trim()).Trim().Replace("\\", "\\\\").Replace("\"", "\\\"");
				string text12 = string.Concat(new string[]
				{
					"{\"itemName\":\"",
					text10,
					"\",\"itemOptions\":\"",
					text11,
					"\",\"bdvcd\":\"",
					this.panelPop1.PairHidden("BDVCD").Value,
					"\"}"
				});
				HttpWebRequest httpWebRequest = (HttpWebRequest)WebRequest.Create(text9);
				httpWebRequest.Method = "POST";
				httpWebRequest.ContentType = "application/json";
				httpWebRequest.Timeout = 10000;
				byte[] bytes = Encoding.UTF8.GetBytes(text12);
				using (Stream requestStream = httpWebRequest.GetRequestStream())
				{
					requestStream.Write(bytes, 0, bytes.Length);
				}
				string text13 = "";
				using (HttpWebResponse httpWebResponse = (HttpWebResponse)httpWebRequest.GetResponse())
				{
					using (StreamReader streamReader = new StreamReader(httpWebResponse.GetResponseStream(), Encoding.UTF8))
					{
						text13 = streamReader.ReadToEnd();
					}
				}
				string text14 = VvicParse.SplitCenter(text13, "\"cate1cd\": \"", "\"");
				string text15 = VvicParse.SplitCenter(text13, "\"cate2cd\": \"", "\"");
				string text16 = VvicParse.SplitCenter(text13, "\"note\": \"", "\"");
				string text17 = VvicParse.SplitCenter(text13, "\"manualReview\": ", ",");
				if (text14 != "" && text15 != "")
				{
					this.panelPop1.PairCombo("CATE1CD").REF20 = this.panelPop1.PairHidden("BDVCD").Value;
					this.panelPop1.PairCombo("CATE2CD").REF20 = this.panelPop1.PairHidden("BDVCD").Value;
					this.panelPop1.PairCombo("CATE1CD").Value = text14;
					Application.DoEvents();
					this.panelPop1.PairCombo("CATE2CD").REF01 = text14;
					Application.DoEvents();
					this.panelPop1.PairCombo("CATE2CD").Value = text15;
					Application.DoEvents();
					this.panelPop1.PairCombo("CATE1CD").Value = text14;
					if (text17.IndexOf("true") > -1 && text16 != "")
					{
						this.panelPop1.PairText("ENDMSG").Value = text16;
					}
				}
			}
			catch
			{
			}
		}
	}
	catch (Exception ex)
	{
		this.panelPop1.PairText("ITEMCD").Value = "Passing Error";
		this.panelPop1.PairText("ITEMNM").Value = ex.Message;
		this.panelPop1.PairText("OP1NM").Value = "Passing Error";
		this.panelPop1.PairText("OP2NM").Value = "Passing Error";
		int num2 = 0;
		this.panelPop1.PairNumber("PURPRICE").Value = num2.ToString();
		this.panelPop1.PairText("SUPPNM").Value = "Passing Error";
		this.panelPop1.PairText("SUPPITEMCD").Value = "Passing Error";
		this.panelPop1.PairText("ITEMSTT").Value = "Passing Error";
		this.pictureBox3.Image = null;
		RjMsgBox.Show("解析错误");
	}
}
