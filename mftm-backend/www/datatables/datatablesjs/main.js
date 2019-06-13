let filter = {
	table: 'coinbase_messages',
	unique: true,
	transaction: undefined,
	annotated: undefined,
	search: undefined,
	tags: '',
	offset: 0
}

// var cd = getCookie("userData")
// if (cd) {
// 	var ud = $.parseJSON(getCookie("userData"))	
// 	if (ud.Search) {
// 		console.log(ud.Search)
// 		filter.search = hex_to_ascii(ud.Search)
// 	}
// 	if (ud.Offset) {
// 		filter.offset = ud.Offset
// 	}
// 	if(ud.Tag)
// 	{
// 		filter.tags = ud.Tag
// 	}
// }

var app = new Vue({
    el: '#app',
    data() {
        return {
			filter,
			results: [],
			resultsCount: 0,
  	      	progressCount: 0,
			autoreview: false,
			loading: false,
			bottomloading: false
        }
    },
    methods: {
        search() {
			this.results = []
			this.filter.offset = 0	
			this.progressCount = 0
			let filter = JSON.parse(JSON.stringify(this.filter))
			if (filter.transaction == '') filter.transaction = undefined
			if (filter.search == '') filter.search = undefined

			if (filter.search) {
				filter.search = encodeHexString(filter.search)
			}

			filter.tags = this.filter.tags.split(',')
				.map(x => x.trim())
				.filter(x => x != '')

			// out vue interface sets the value of some properties to "undefined"
			// instead of undefined. Fix this here.
			for (key in filter) {
				if (filter[key] == "undefined") filter[key] = undefined
			}

			//this.results = []
			
			console.log(this.filter.offset)
            const url = `${window.location.protocol}//${window.location.host}/api/datatables/search.htm?${Qs.stringify(filter)}`
            //console.log(filter.offset)
			//fetch(url, { method: 'get', headers: getAuthHeaders() })
			
			this.loading = true;

            fetch(url)
                .then(res => res.json())
                .then(json => {
                    console.log("search results")
					console.log(json)
					
					json.forEach(obj => {
						console.log(obj.utf8_data)
						obj.expanded = false
						// if (dataCounts.hasOwnProperty(obj.data_hash)) {
						// 	obj.count = dataCounts[obj.data_hash]
						// }
						obj.displayData = obj.utf8_data
						if (obj.format) {
							formatUTF8(obj)
						}
						obj.tags = decodeTagString(obj.tags)
						//console.log(obj.id)
					})
					this.loading = false;
					this.progressCount = parseInt(this.filter.offset) + json.length
					//app.results = json

                    this.results = [...this.results, ...json];
				});

				this.filter.offset++
				console.log(this.filter.offset)

				let bottomOfWindow = document.documentElement.scrollTop + window.innerHeight === document.documentElement.offsetHeight;
				if (this.bottomOfWindow) {
					//this.scroll(this.results);		
					this.scroll()		
				}				                
        },
        //scroll(results) {
		scroll() {
            window.onscroll = () => {
				
                let bottomOfWindow = document.documentElement.scrollTop + window.innerHeight === document.documentElement.offsetHeight;
				
                if (bottomOfWindow) {
					filter.offset++
					
					console.log(filter.offset)
					const url = `${window.location.protocol}//${window.location.host}/api/datatables/search.htm?${Qs.stringify(filter)}`
					this.bottomloading = true;
                    //fetch(url, { method: 'get', headers: getAuthHeaders() })
                    fetch(url)
                        .then(res => res.json())
                        .then(json => {
                            console.log("scroll results")
							console.log(json)
							this.progressCount = parseInt(this.filter.offset) + json.length
							json.forEach(obj => {
								console.log(obj.utf8_data)
								obj.expanded = false
								// if (dataCounts.hasOwnProperty(obj.data_hash)) {
								// 	obj.count = dataCounts[obj.data_hash]
								// }
								obj.displayData = obj.utf8_data
								if (obj.format) {
									formatUTF8(obj)
								}
								obj.tags = decodeTagString(obj.tags)
								//console.log(obj.id)
							})
							this.results = [...this.results, ...json];
							this.bottomloading = false;	
						});
					
                }
            };
        },
    },
    mounted() {
        this.scroll(this.results);
    },
    beforeMount() {
        this.search();
    }
})



//Vue.config.devtools = true

//document.getElementById('filter-button').onclick = search

// document.getElementById('next-button').onclick = (e) => {
// 	app.filter.offset = (parseInt(app.filter.offset) || 0) + 5
// 	search()
// 	e.preventDefault()
// }

// document.getElementById('prev-button').onclick = (e) => {
// 	app.filter.offset = Math.max(0, parseInt(app.filter.offset) - 5)
// 	search()
// 	e.preventDefault()
// }

String.prototype.insertAt = function (index, string) {
	return this.substr(0, index) + string + this.substr(index);
}

String.prototype.removeCharAt = function (index) {
	return this.slice(0, index) + this.slice(index + 1);
}

// a map from data_hash => count used to display the number of times a message
// appears in the database
//const dataCounts = {}
//const socket = io.connect(`https://${location.host}`)
// the number of times a message appears in the blockchain
// data = {blockHash, count}
// socket.on('data-count', data => {
// 	dataCounts[data.dataHash] = data.count

// })

socket.on('search-count-un', data => {
	socket.on('search-count-un', data => {
		// this is kind of a hack because the 'search-count' event is broadcast to
		// all clients :/
		if (parseFloat(data.clientId) == filter.clientId)
			app.resultsCount = data.nc
	})
	// this is kind of a hack because the 'search-count' event is broadcast to
	// all clients :/
	if (parseFloat(data.clientId) == filter.clientId)
		app.resultsCount = data.nc
})

//document.onload = search()

//document.onload = search()



// https://stackoverflow.com/questions/2901102/how-to-print-a-number-with-commas-as-thousands-separators-in-javascript
function commaFormatNumber(x) {
	return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function encodeHexString(string) {
	let encoded = ''
	for (let i = 0; i < string.length; i++) {
		encoded += string.charCodeAt(i).toString(16)
	}
	return encoded
}

// function allValid() {
// 	app.results.forEach(res => {
// 		res.valid = true
// 		updateRecord('valid', res)
// 	})

// }

// function autoreview() {
// 	if (app.autoreview) {
// 		app.results.forEach((result) => {
// 			result.reviewed = true
// 			updateRecord('reviewed', result)
// 		})
// 	}
// }

function formatUTF8(result) {

	if (result.displayData.length < 20) return

	if (result.format) {
		let formatted = ''
		for (let i = 0; i < result.displayData.length; i += 20) {
			formatted += result.displayData.slice(i, i + 20) + '\n'
		}
		result.displayData = formatted
	}
}

// function search() {

// 	//autoreview()

// 	// make a copy, because we are going to mutate some of the data and 
// 	// we don't want that to show up in the view
// 	let filter = JSON.parse(JSON.stringify(app.filter))
// 	if (filter.transaction == '') filter.transaction = undefined
// 	if (filter.search == '') filter.search = undefined

// 	if (filter.search) {
// 		filter.search = encodeHexString(filter.search)
// 	}

// 	// if (filter.unique) {
// 	// 	filter.table += '_unique'
// 	// 	filter.unique = undefined
// 	// }

// 	filter.tags = app.filter.tags.split(',')
// 		.map(x => x.trim())
// 		.filter(x => x != '')

// 	// out vue interface sets the value of some properties to "undefined"
// 	// instead of undefined. Fix this here.
// 	for (key in filter) {
// 		if (filter[key] == "undefined") filter[key] = undefined
// 	}

// 	app.results = []
// 	app.progressCount = 0
// 	const prevScrollHeight = window.pageYOffset

// 	//console.log(filter)

// 	const url = `${window.location.protocol}//${window.location.host}/api/datatables/search.htm?${Qs.stringify(filter)}`
// 	//fetch(url, { method: 'get', headers: getAuthHeaders() })
// 	fetch(url)
// 		.then(res => res.json())
// 		.then(json => {
// 			console.log("main results")
// 			console.log(json)

// 			app.progressCount = parseInt(app.filter.offset) + json.length
// 			json.forEach(obj => {
// 				obj.expanded = false
// 				if (dataCounts.hasOwnProperty(obj.data_hash)) {
// 					obj.count = dataCounts[obj.data_hash]
// 				}
// 				obj.displayData = obj.utf8_data
// 				if (obj.format) {
// 					formatUTF8(obj)
// 				}
// 				obj.tags = decodeTagString(obj.tags)
// 				//console.log(obj.id)
// 			})

// 			app.results = json
// 			//setTimeout(() => window.scrollTo(0, prevScrollHeight), 0)
// 		})
// }

function encodeTagsString(tags) {
	return ',' + tags.split(',').map(x => x.trim()).filter(x => x != '').join(',') + ','
}

function decodeTagString(string) {
	return string.split(',') // replace ','
		.join(', ') // with ', '
		.replace(/^, /, '') // remove leading ', '
		.replace(/, $/, '') // remove trailing ', '
}

// function updateRecord(prop, result) {

// 	const url = `${window.location.protocol}//${window.location.host}/api/datatables/search.htm`

// 	let value = result[prop]
// 	if (prop == 'tags') {
// 		value = encodeTagsString(value)
// 	}

// 	const body = {
// 		table: filter.table + '_unique',
// 		data: result.data,
// 		update: prop,
// 		value: value
// 	}

// 	const headers = getAuthHeaders()
// 	headers.append('Accept', 'application/json')
// 	headers.append('Content-Type', 'application/json')

// 	fetch(url, { method: 'post', body: JSON.stringify(body), headers })
// }

// function getCookie(cname) {
// 	var name = cname + "=";
// 	var decodedCookie = decodeURIComponent(document.cookie);
// 	var ca = decodedCookie.split(';');
// 	for (var i = 0; i < ca.length; i++) {
// 		var c = ca[i];
// 		while (c.charAt(0) == ' ') {
// 			c = c.substring(1);
// 		}
// 		if (c.indexOf(name) == 0) {
// 			return c.substring(name.length, c.length);
// 		}
// 	}
// 	return "";
// }

function hex_to_ascii(str1) {
	var hex = str1.toString();
	var str = '';
	for (var n = 0; n < hex.length; n += 2) {
		str += String.fromCharCode(parseInt(hex.substr(n, 2), 16));
	}
	return str;
}
